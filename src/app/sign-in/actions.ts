"use server";

import { redirect } from "next/navigation";
import { createClient, isDemo } from "@/lib/supabase";

export async function sendSignInLink(form: FormData) {
  if (isDemo()) redirect("/");
  const submitted = form.get("email");
  if (typeof submitted !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(submitted.trim()) || submitted.length > 254) {
    redirect("/sign-in?status=invalid");
  }
  const db = await createClient();
  await db.auth.signInWithOtp({ email: submitted.trim().toLowerCase(), options: { shouldCreateUser: false } });
  redirect("/sign-in?status=sent");
}

export async function signOut() {
  if (!isDemo()) {
    const db = await createClient();
    const { error } = await db.auth.signOut({ scope: "local" });
    if (error) redirect("/sign-in?status=sign-out-failed");
  }
  redirect("/sign-in");
}
