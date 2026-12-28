import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { coordinatorSignInCookie, signInPath, signedInPath } from "@/lib/sign-in";
import { createClient, isDemo } from "@/lib/supabase";

async function confirmToken(token_hash: string) {
  if (isDemo()) redirect("/");
  const store = await cookies();
  const coordinatorIntent = store.has(coordinatorSignInCookie);
  const signIn = signInPath(coordinatorIntent);
  const db = await createClient();
  const { data, error } = await db.auth.verifyOtp({ token_hash, type: "email" });
  if (error || !data.user || !data.session) redirect(`${signIn}?status=expired`);

  store.delete(coordinatorSignInCookie);
  redirect(await signedInPath(db, data.user.id, coordinatorIntent));
}

export const metadata = {
  title: "Confirm sign-in",
  referrer: "no-referrer" as const,
};

export default async function Confirm({ searchParams }: { searchParams: Promise<{ token_hash?: string }> }) {
  const { token_hash } = await searchParams;
  if (typeof token_hash !== "string" || !token_hash || token_hash.length > 512) {
    const store = await cookies();
    const signIn = signInPath(store.has(coordinatorSignInCookie));
    redirect(`${signIn}?status=expired`);
  }
  await confirmToken(token_hash);
}
