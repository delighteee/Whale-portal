"use client";

import { useRef, useState } from "react";
import MuxPlayer, { type MuxPlayerRefAttributes } from "@mux/mux-player-react";
import { Play, RefreshCw } from "lucide-react";
import type { Playback } from "@/lib/types";
import { FeedbackToast, type FeedbackTone } from "@/components/feedback-toast";

export function RecordingPlayer({ classId, title }: { classId: string; title: string }) {
  const [playback, setPlayback] = useState<Playback>();
  const [startTime, setStartTime] = useState(0);
  const [feedback, setFeedback] = useState<{ message: string; tone: FeedbackTone }>();
  const [loading, setLoading] = useState(false);
  const player = useRef<MuxPlayerRefAttributes>(null);

  async function loadPlayback() {
    setStartTime(player.current?.currentTime ?? 0);
    setLoading(true);
    setFeedback({ message: "Requesting recording access…", tone: "info" });
    try {
      const response = await fetch(`/api/media/playback/${classId}`, { cache: "no-store", redirect: "error" });
      if (!response.ok) {
        const payload = await response.json().catch(() => null) as { error?: string } | null;
        throw new Error(payload?.error ?? "Playback access is unavailable.");
      }
      setPlayback(await response.json());
      setFeedback({ message: "Recording ready to play.", tone: "success" });
    } catch (cause) {
      setFeedback({
        message: cause instanceof Error ? cause.message : "We couldn’t load this recording. Try again or sign in again.",
        tone: "error",
      });
    } finally {
      setLoading(false);
    }
  }

  return <>
    {playback && <MuxPlayer
      key={playback.tokens.playback}
      ref={player}
      playbackId={playback.playbackId}
      tokens={playback.tokens}
      videoTitle={title}
      startTime={startTime}
      streamType="on-demand"
      onError={() => setFeedback({ message: "Playback was interrupted. Refresh video access to try again.", tone: "error" })}
    />}
    <div className={playback ? "playback-actions" : "recording-placeholder"}>
      <button className={playback ? "button" : "button button-light"} onClick={loadPlayback} disabled={loading}>
        {playback ? <RefreshCw size={16} aria-hidden /> : <Play size={16} aria-hidden />}
        {loading ? "Requesting access…" : playback ? "Refresh video access" : "Load recording"}
      </button>
      <FeedbackToast message={feedback?.message ?? ""} tone={feedback?.tone ?? "info"} onDismiss={() => setFeedback(undefined)} />
    </div>
  </>;
}
