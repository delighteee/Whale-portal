import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { coordinatorSignInCookie, signInPath, signedInPath } from "@/lib/sign-in";
import { createClient, supabaseIsConfigured } from "@/lib/supabase";

export async function GET(request: Request) {
  const store = await cookies();
  const coordinatorIntent = store.has(coordinatorSignInCookie);
  const failure = `${signInPath(coordinatorIntent)}?status=expired`;
  const code = new URL(request.url).searchParams.get("code");
  if (!code || code.length > 512 || !supabaseIsConfigured()) redirect(failure);

  const db = await createClient();
  const { data, error } = await db.auth.exchangeCodeForSession(code);
  if (error || !data.user || !data.session) redirect(failure);

  store.delete(coordinatorSignInCookie);
  redirect(await signedInPath(db, data.user.id, coordinatorIntent));
}
