"use client";

import { useState, useTransition } from "react";
import { setRsvp } from "@/app/(portal)/classes/[id]/actions";
import { FeedbackToast, type FeedbackTone } from "@/components/feedback-toast";

export function Rsvp({ classId, confirmed, demo }: { classId: string; confirmed: boolean; demo: boolean }) {
  const [pending, startTransition] = useTransition();
  const [attending, setAttending] = useState(confirmed);
  const [feedback, setFeedback] = useState<{ message: string; tone: FeedbackTone }>();

  return <div>
    <p role="status">{attending ? "You’re attending." : "You haven’t RSVP’d."} {demo && "Local preview."}</p>
    <button disabled={pending} className="button" onClick={() => startTransition(async () => {
      const nextAttending = !attending;
      setFeedback({ message: nextAttending ? "Saving your RSVP…" : "Withdrawing your RSVP…", tone: "info" });
      const result = await setRsvp(classId, nextAttending);
      if (result.error) setFeedback({ message: result.error, tone: "error" });
      else {
        setAttending(nextAttending);
        setFeedback({ message: nextAttending ? "Your RSVP was saved." : "Your RSVP was withdrawn.", tone: "success" });
      }
    })}>{pending ? "Saving…" : attending ? "Withdraw RSVP" : "RSVP"}</button>
    <FeedbackToast message={feedback?.message ?? ""} tone={feedback?.tone ?? "info"} onDismiss={() => setFeedback(undefined)} />
  </div>;
}
