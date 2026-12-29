"use client";

import { useActionState, useState } from "react";
import { inviteStudents, type InvitationState } from "@/app/(staff)/coordinator/enrollment-actions";

export function StudentInvites({ cohorts, configured }: { cohorts: { id: string; name: string }[]; configured: boolean }) {
  const [state, submit, pending] = useActionState(inviteStudents, {} satisfies InvitationState);
  const [emails, setEmails] = useState("");
  const [cohort, setCohort] = useState(cohorts.length === 1 ? cohorts[0].id : "");
  const sent = state.results?.filter((result) => result.sent).length ?? 0;

  return <form className="staff-form" action={submit} aria-busy={pending}>
    <p>Inviting students activates their cohort access and emails each student a private sign-in link.</p>
    {!configured && <p role="alert">Set up invitation email delivery to use this form.</p>}
    <div className="staff-field">
      <label htmlFor="invite-cohort">Cohort</label>
      <select id="invite-cohort" name="cohort" required value={cohort}
        onChange={(event) => setCohort(event.target.value)} disabled={pending || !configured}>
        <option value="">Select a cohort</option>
        {cohorts.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
      </select>
    </div>
    <div className="staff-field">
      <label htmlFor="invite-emails">Student emails</label>
      <textarea id="invite-emails" name="emails" rows={4} maxLength={6000} required spellCheck={false}
        autoCapitalize="none" autoComplete="off" placeholder="student@example.com" aria-describedby="invite-email-hint"
        disabled={pending || !configured} value={emails} onChange={(event) => setEmails(event.target.value)} />
      <p id="invite-email-hint">Enter up to 20 addresses, separated by commas or new lines.</p>
    </div>
    <button className="button" disabled={pending || !configured}>{pending ? "Sending invitations…" : "Send invitations"}</button>
    {state.error && <p role="alert">{state.error}</p>}
    {state.results && <div className="staff-preview">
      <strong role="status">{sent} of {state.results.length} sent</strong>
      <ul className="staff-records">
        {state.results.map(({ email, sent, message }) => <li key={email}>
          <strong>{email}</strong>
          <span className={sent ? undefined : "error-message"}>{message}</span>
        </li>)}
      </ul>
    </div>}
  </form>;
}
