import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Brand } from "@/components/navigation";
import { coordinatorSignInCookie, signedInPath } from "@/lib/sign-in";
import { createClient, supabaseIsConfigured } from "@/lib/supabase";

export const metadata = { title: "Accept invitation", referrer: "no-referrer" as const };
const expired = "/sign-in?status=expired";

async function acceptInvitation(form: FormData) {
  "use server";

  const tokenHash = form.get("token");
  if (typeof tokenHash !== "string" || !tokenHash || tokenHash.length > 512 || !supabaseIsConfigured()) redirect(expired);

  const db = await createClient();
  const { data, error } = await db.auth.verifyOtp({ token_hash: tokenHash, type: "email" });
  if (error || !data.user || !data.session) redirect(expired);

  (await cookies()).delete(coordinatorSignInCookie);
  redirect(await signedInPath(db, data.user.id, false));
}

export default async function AcceptInvitation({ searchParams }: { searchParams: Promise<{ token_hash?: string }> }) {
  const { token_hash: tokenHash } = await searchParams;
  if (typeof tokenHash !== "string" || !tokenHash || tokenHash.length > 512 || !supabaseIsConfigured()) redirect(expired);

  return <main className="auth-shell">
    <Brand />
    <section className="detail-card">
      <h1>Accept your invitation</h1>
      <p>Continue to open your WHALE Fellowship account.</p>
      <form action={acceptInvitation}>
        <input type="hidden" name="token" value={tokenHash} />
        <button className="button">Open fellowship portal</button>
      </form>
    </section>
  </main>;
}
