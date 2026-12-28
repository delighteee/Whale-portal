"use client";

import { useState, useTransition } from "react";
import { setRsvp } from "@/app/(portal)/classes/[id]/actions";

export function Rsvp({ classId, confirmed, demo }: { classId: string; confirmed: boolean; demo: boolean }) {
  const [pending, startTransition] = useTransition();
  const [attending, setAttending] = useState(confirmed);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  return <div>
    <p role="status">{attending ? "You’re attending." : "You haven’t RSVP’d."} {demo && "Local preview."}</p>
    <button disabled={pending} className="button" onClick={() => startTransition(async () => {
      setError("");
      setNotice("");
      const nextAttending = !attending;
      const result = await setRsvp(classId, nextAttending);
      if (result.error) setError(result.error);
      else {
        setAttending(nextAttending);
        setNotice(nextAttending ? "Your RSVP was saved." : "Your RSVP was withdrawn.");
      }
    })}>{pending ? "Saving…" : attending ? "Withdraw RSVP" : "RSVP"}</button>
    {notice && <p role="status" aria-live="polite">{notice}</p>}
    {error && <p role="alert" aria-live="assertive">{error}</p>}
  </div>;
}
