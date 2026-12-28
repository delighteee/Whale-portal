"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { coordinatorSignInCookie, coordinatorSignInPath } from "@/lib/sign-in";
import { createClient, isDemo, supabaseIsConfigured } from "@/lib/supabase";

async function sendLink(form: FormData, coordinator: boolean) {
  const path = coordinator ? coordinatorSignInPath : "/sign-in";
  if (!coordinator && isDemo()) redirect("/");
  if (!supabaseIsConfigured()) redirect(path);

  const submitted = form.get("email");
  if (typeof submitted !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(submitted.trim()) || submitted.length > 254) {
    redirect(`${path}?status=invalid`);
  }

  const db = await createClient();
  const store = await cookies();
  if (!coordinator) {
    store.delete(coordinatorSignInCookie);
  }

  const { error } = await db.auth.signInWithOtp({
    email: submitted.trim().toLowerCase(),
    options: { shouldCreateUser: false },
  });
  if (error) {
    store.delete(coordinatorSignInCookie);
    redirect(`${path}?status=email-error`);
  }

  if (coordinator) {
    store.set(coordinatorSignInCookie, "1", {
      httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 3600,
    });
  }

  redirect(`${path}?status=sent`);
}

export async function sendSignInLink(form: FormData) {
  await sendLink(form, false);
}

export async function sendCoordinatorSignInLink(form: FormData) {
  await sendLink(form, true);
}

async function endSession(path: string) {
  const store = await cookies();
  store.delete(coordinatorSignInCookie);
  if (supabaseIsConfigured()) {
    const db = await createClient();
    const { error } = await db.auth.signOut({ scope: "local" });
    if (error) redirect(`${path}?status=sign-out-failed`);
  }
  redirect(path);
}

export async function signOut() {
  await endSession("/sign-in");
}

export async function signOutCoordinator() {
  await endSession(coordinatorSignInPath);
}
