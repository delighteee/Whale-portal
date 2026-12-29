import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { coordinatorSignInCookie, signInPath, signedInPath } from "@/lib/sign-in";
import { createClient, supabaseIsConfigured } from "@/lib/supabase";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const store = await cookies();
  const coordinatorIntent = store.has(coordinatorSignInCookie);
  const failure = new URL(`${signInPath(coordinatorIntent)}?status=expired`, url.origin);
  const tokenHash = url.searchParams.get("token_hash");

  if (!tokenHash || tokenHash.length > 512 || !supabaseIsConfigured()) {
    return NextResponse.redirect(failure);
  }

  const db = await createClient();
  const { data, error } = await db.auth.verifyOtp({ token_hash: tokenHash, type: "email" });
  if (error || !data.user || !data.session) return NextResponse.redirect(failure);

  store.delete(coordinatorSignInCookie);
  const destination = await signedInPath(db, data.user.id, coordinatorIntent);
  return NextResponse.redirect(new URL(destination, url.origin));
}
