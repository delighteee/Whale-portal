import { redirect } from "next/navigation";
import { Brand } from "@/components/navigation";
import { createClient, isDemo } from "@/lib/supabase";

async function confirm(form: FormData) {
  "use server";
  if (isDemo()) redirect("/");
  const token_hash = form.get("token");
  if (typeof token_hash !== "string" || !token_hash || token_hash.length > 512) redirect("/sign-in?status=expired");
  const db = await createClient();
  const { error } = await db.auth.verifyOtp({ token_hash, type: "email" });
  redirect(error ? "/sign-in?status=expired" : "/");
}

export const metadata = {
  title: "Confirm sign-in",
  referrer: "no-referrer" as const,
};

export default async function Confirm({ searchParams }: { searchParams: Promise<{ token_hash?: string }> }) {
  const { token_hash } = await searchParams;
  if (typeof token_hash !== "string" || !token_hash || token_hash.length > 512) redirect("/sign-in?status=expired");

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
