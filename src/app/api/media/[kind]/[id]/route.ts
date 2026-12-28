import { createClient } from "@supabase/supabase-js";
import { createPrivateKey } from "node:crypto";
import { SignJWT } from "jose";
import { getAssignment, getClass, getPortal, getResources, isUuid } from "@/lib/portal";
import { isDemo, supabaseConfig } from "@/lib/supabase";
import type { Playback } from "@/lib/types";

const headers = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" };
const unavailable = (message = "This resource is unavailable.", status = 404) =>
  Response.json({ error: message }, { status, headers });

export async function GET(_: Request, { params }: { params: Promise<{ kind: string; id: string }> }) {
  const { kind, id } = await params;
  if (isDemo() || !isUuid(id) || !["playback", "slides", "attachment"].includes(kind)) return unavailable();
  await getPortal();

  if (kind === "attachment") {
    const assignment = await getAssignment(id);
    return signedPdf(assignment?.attachment_path);
  }

  const session = await getClass(id);
  if (!session || session.status === "cancelled") return unavailable();
  const resources = await getResources(id);
  if (kind === "slides") return signedPdf(resources?.slides_path);

  if (resources?.recording_state !== "ready" || !resources.mux_playback_id) return unavailable();
  const keyId = process.env.MUX_SIGNING_KEY_ID;
  const encodedKey = process.env.MUX_SIGNING_PRIVATE_KEY;
  if (!keyId || !encodedKey) return unavailable("Video playback is not configured yet. Contact your coordinator.", 503);

  const playbackId = resources.mux_playback_id;
  const key = createPrivateKey(Buffer.from(encodedKey, "base64"));
  const expiration = Math.floor(Date.now() / 1000) + 15 * 60;
  const sign = (audience: string) => new SignJWT({})
    .setProtectedHeader({ alg: "RS256", kid: keyId })
    .setSubject(playbackId)
    .setAudience(audience)
    .setExpirationTime(expiration)
    .sign(key);
  const [playback, thumbnail, storyboard] = await Promise.all([sign("v"), sign("t"), sign("s")]);
  return Response.json({ playbackId, tokens: { playback, thumbnail, storyboard } } satisfies Playback, { headers });
}

async function signedPdf(path: string | null | undefined) {
  if (!path) return unavailable();
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!secret) return unavailable("Document delivery is not configured yet. Contact your coordinator.", 503);
  const storage = createClient(supabaseConfig().url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await storage.storage.from("portal-pdfs").createSignedUrl(path, 120);
  if (error) return unavailable();
  return new Response(null, { status: 307, headers: { ...headers, Location: data.signedUrl } });
}
