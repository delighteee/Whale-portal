"use client";

import { useState, useTransition } from "react";
import { setRsvp } from "@/app/(portal)/classes/[id]/actions";

export function Rsvp({ classId, confirmed, demo }: { classId: string; confirmed: boolean; demo: boolean }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  return <div>
    <p role="status">{confirmed ? "You’re attending." : "You haven’t RSVP’d."} {demo && "Local preview."}</p>
    <button disabled={pending} className="button" onClick={() => startTransition(async () => {
      setError("");
      const result = await setRsvp(classId, !confirmed);
      if (result.error) setError(result.error);
    })}>{pending ? "Saving…" : confirmed ? "Withdraw RSVP" : "RSVP"}</button>
    {error && <p role="alert">{error}</p>}
  </div>;
}
