"use client";

import { X } from "lucide-react";

export type FeedbackTone = "info" | "success" | "error";

export function FeedbackToast({
  message,
  tone,
  onDismiss,
}: {
  message: string;
  tone: FeedbackTone;
  onDismiss?: () => void;
}) {
  if (!message) return null;

  const liveRole = tone === "error" ? "alert" : "status";
  return <div className={`feedback-toast feedback-toast-${tone}`} role={liveRole} aria-live={tone === "error" ? "assertive" : "polite"}>
    <span>{message}</span>
    {onDismiss && <button className="feedback-dismiss" type="button" onClick={onDismiss} aria-label="Dismiss notification">
      <X size={16} aria-hidden />
    </button>}
  </div>;
}
