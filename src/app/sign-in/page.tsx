import Link from "next/link";
import { Brand } from "@/components/navigation";
import { FeedbackToast } from "@/components/feedback-toast";
import { isDemo } from "@/lib/supabase";
import { sendSignInLink, signOut } from "./actions";

export const metadata = { title: "Sign in" };

const messages: Record<string, string> = {
  sent: "If this email has been invited, a sign-in link will arrive shortly.",
  invalid: "Enter a valid email address.",
  expired: "The sign-in link is invalid or expired. Request a new link.",
  enrollment: "This account has no active enrollment. Contact your fellowship coordinator if you need access.",
  "email-error": "We couldn’t send the sign-in link. Check your email provider configuration and try again.",
  "sign-out-failed": "Sign-out was interrupted. Try signing out again.",
};

export default async function SignIn({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  return <main className="auth-shell">
    <Brand />
    <section className="detail-card">
      <h1>Sign in</h1><p>Use the email address on your fellowship roster.</p>
      {status && Object.hasOwn(messages, status) && <FeedbackToast message={messages[status]} tone={status === "sent" ? "success" : "error"} />}
      {isDemo() ? <Link href="/" className="button">Open local preview</Link> :
        <form action={sendSignInLink} className="auth-form">
          <label htmlFor="email">Enrollment email</label>
          <input id="email" type="email" name="email" autoComplete="email" maxLength={254} required />
          <button className="button">Email me a sign-in link</button>
        </form>}
      {(status === "enrollment" || status === "sign-out-failed") &&
        <form action={signOut}><button className="text-action">Sign out</button></form>}
      <div className="auth-options"><Link href="/coordinator/sign-in" className="inline-link">Coordinator sign-in</Link></div>
    </section>
  </main>;
}
