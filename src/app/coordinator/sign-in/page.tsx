import Link from "next/link";
import { redirect } from "next/navigation";
import { sendCoordinatorSignInLink, signOutCoordinator } from "@/app/sign-in/actions";
import { Brand } from "@/components/navigation";
import { FeedbackToast } from "@/components/feedback-toast";
import { getAuthenticatedPortal } from "@/lib/portal";
import { supabaseIsConfigured } from "@/lib/supabase";

export const metadata = { title: "Coordinator sign-in" };

const messages: Record<string, string> = {
  sent: "If this email has an account, a sign-in link will arrive shortly.",
  invalid: "Enter a valid email address.",
  expired: "The sign-in link is invalid or expired. Request a new link.",
  access: "This account doesn’t have coordinator access. Use your authorized staff email.",
  "email-error": "We couldn’t send the sign-in link. Check your email provider configuration and try again.",
  "sign-out-failed": "Sign-out was interrupted. Try signing out again.",
};

export default async function CoordinatorSignIn({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const [{ status }, portal] = await Promise.all([searchParams, getAuthenticatedPortal()]);
  if (portal?.coordinator && status !== "sign-out-failed") redirect("/coordinator");

  const configured = supabaseIsConfigured();
  return <main className="auth-shell">
    <Brand />
    <section className="detail-card coordinator-auth">
      <h1>Coordinator sign-in</h1>
      <p>Use your authorized staff email to receive a sign-in link.</p>
      {!configured && <p id="coordinator-setup" role="alert">Connect Supabase to enable coordinator sign-in.</p>}
      {status && Object.hasOwn(messages, status) && <FeedbackToast message={messages[status]} tone={status === "sent" ? "success" : "error"} />}
      <form action={sendCoordinatorSignInLink} className="auth-form" aria-describedby={configured ? undefined : "coordinator-setup"}>
        <label htmlFor="staff-email">Staff email</label>
        <input id="staff-email" type="email" name="email" autoComplete="email" maxLength={254} required disabled={!configured} />
        <button className="button" disabled={!configured}>Email me a sign-in link</button>
      </form>
      <div className="auth-options">
        <Link className="inline-link" href="/sign-in">Fellow sign-in</Link>
        {portal && <form action={signOutCoordinator}><button className="text-action">Sign out</button></form>}
      </div>
    </section>
  </main>;
}
