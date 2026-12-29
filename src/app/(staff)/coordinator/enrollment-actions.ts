"use server";

import { createClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { requireCoordinator } from "@/lib/coordinator";
import { enrollmentInvitationConfig } from "@/lib/enrollment-invitations";
import { isUuid } from "@/lib/portal";
import { supabaseConfig } from "@/lib/supabase";

type InvitationResult = { email: string; sent: boolean; message: string };
export type InvitationState = { error?: string; results?: InvitationResult[] };

export async function inviteStudents(_: InvitationState, form: FormData): Promise<InvitationState> {
  const { db } = await requireCoordinator();
  const config = enrollmentInvitationConfig();
  if (!config) return { error: "Invitation email setup is incomplete." };

  const cohortId = form.get("cohort");
  const input = form.get("emails");
  if (typeof cohortId !== "string" || !isUuid(cohortId)) return { error: "Choose a cohort." };
  if (typeof input !== "string" || input.length > 6000) return { error: "Enter up to 20 email addresses." };
  const emails = [...new Set(input.toLowerCase().split(/[\s,;]+/).filter(Boolean))];
  if (!emails.length || emails.length > 20) return { error: "Enter between 1 and 20 email addresses." };

  const { data: cohort, error: cohortError } = await db.from("cohorts").select("id,name").eq("id", cohortId).maybeSingle();
  if (cohortError || !cohort) return { error: "Could not load the selected cohort. Refresh and try again." };

  const admin = createClient(supabaseConfig().url, config.supabaseSecret, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const results: InvitationResult[] = [];
  const messages: { from: string; to: string[]; subject: string; text: string }[] = [];
  const prepared: InvitationResult[] = [];

  for (const email of emails) {
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      results.push({ email, sent: false, message: "Enter a valid email address." });
      continue;
    }

    const result = { email, sent: false, message: "Could not prepare the invitation. Try this address again." };
    results.push(result);
    try {
      // generateLink provisions new users and returns a fresh link for existing users.
      const { data, error } = await admin.auth.admin.generateLink({ type: "magiclink", email });
      if (error || !data.user?.id || !data.properties?.hashed_token) continue;

      const { error: enrollmentError } = await admin.from("cohort_memberships").upsert(
        { cohort_id: cohort.id, user_id: data.user.id, active: true },
        { onConflict: "cohort_id,user_id" },
      );
      if (enrollmentError) {
        result.message = "Could not save cohort access. No invitation was sent.";
        continue;
      }

      const link = new URL("/auth/invite", config.origin);
      link.searchParams.set("token_hash", data.properties.hashed_token);
      messages.push({
        from: config.from,
        to: [email],
        subject: "Your WHALE Fellowship portal invitation",
        text: `You’ve been invited to join ${cohort.name} in the WHALE Fellowship portal.\n\nOpen this link to sign in and access your cohort:\n${link.href}\n\nThis link is for you and expires. You can request a fresh sign-in link from ${config.origin}/sign-in if needed.`,
      });
      result.message = "Cohort access is active. Email sending could not be confirmed.";
      prepared.push(result);
    } catch {
      // Isolate provider and network failures so the remaining recipients can still be processed.
    }
  }

  if (prepared.length) {
    try {
      const response = await fetch("https://api.resend.com/emails/batch", {
        method: "POST",
        headers: { Authorization: `Bearer ${config.resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify(messages),
        signal: AbortSignal.timeout(10_000),
      });
      if (response.ok) {
        const payload: { data?: { id?: string }[] } = await response.json();
        if (payload.data?.length === prepared.length) {
          prepared.forEach((result, index) => {
            if (payload.data?.[index]?.id) {
              result.sent = true;
              result.message = "Invitation sent.";
            }
          });
        }
      }
    } catch {
      // A timeout may occur after acceptance. Keep the result marked unconfirmed.
    }
    revalidatePath("/coordinator/enrollment");
  }

  return { results };
}
