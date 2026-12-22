import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Brand } from "@/components/navigation";
import { hasCoordinatorRole } from "@/lib/portal";
import { coordinatorSignInCookie, coordinatorSignInPath } from "@/lib/sign-in";
import { createClient, isDemo } from "@/lib/supabase";

async function confirm(form: FormData) {
  "use server";
  if (isDemo()) redirect("/");
  const store = await cookies();
  const coordinatorIntent = store.has(coordinatorSignInCookie);
  const signIn = coordinatorIntent ? coordinatorSignInPath : "/sign-in";
  const token_hash = form.get("token");
  if (typeof token_hash !== "string" || !token_hash || token_hash.length > 512) redirect(`${signIn}?status=expired`);
  const db = await createClient();
  const { data, error } = await db.auth.verifyOtp({ token_hash, type: "email" });
  if (error || !data.user || !data.session) redirect(`${signIn}?status=expired`);

  store.delete(coordinatorSignInCookie);
  if (await hasCoordinatorRole(db, data.user.id)) redirect("/coordinator");
  redirect(coordinatorIntent ? `${coordinatorSignInPath}?status=access` : "/");
}

export const metadata = {
  title: "Confirm sign-in",
  referrer: "no-referrer" as const,
};

export default async function Confirm({ searchParams }: { searchParams: Promise<{ token_hash?: string }> }) {
  const { token_hash } = await searchParams;
  if (typeof token_hash !== "string" || !token_hash || token_hash.length > 512) {
    const store = await cookies();
    const signIn = store.has(coordinatorSignInCookie) ? coordinatorSignInPath : "/sign-in";
    redirect(`${signIn}?status=expired`);
  }

  return <main className="auth-shell">
    <Brand />
    <section className="detail-card">
      <h1>Confirm sign-in</h1>
      <form action={confirm}>
        <input type="hidden" name="token" value={token_hash} />
        <button className="button">Open fellowship portal</button>
      </form>
    </section>
  </main>;
}
