"use client";

import { useRef, useState } from "react";
import MuxPlayer, { type MuxPlayerRefAttributes } from "@mux/mux-player-react";
import { Play, RefreshCw } from "lucide-react";
import type { Playback } from "@/lib/types";

export function RecordingPlayer({ classId, title }: { classId: string; title: string }) {
  const [playback, setPlayback] = useState<Playback>();
  const [startTime, setStartTime] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const player = useRef<MuxPlayerRefAttributes>(null);

  async function loadPlayback() {
    setStartTime(player.current?.currentTime ?? 0);
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/media/playback/${classId}`, { cache: "no-store", redirect: "error" });
      if (!response.ok) {
        const payload = await response.json().catch(() => null) as { error?: string } | null;
        throw new Error(payload?.error ?? "Playback access is unavailable.");
      }
      setPlayback(await response.json());
      setNotice("Recording ready to play.");
    } catch {
      setError("We couldn’t load this recording. Try again or sign in again.");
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
      onError={() => setError("Playback was interrupted. Refresh video access to try again.")}
    />}
    <div className={playback ? "playback-actions" : "recording-placeholder"}>
      <button className={playback ? "button" : "button button-light"} onClick={loadPlayback} disabled={loading}>
        {playback ? <RefreshCw size={16} aria-hidden /> : <Play size={16} aria-hidden />}
        {loading ? "Requesting access…" : playback ? "Refresh video access" : "Load recording"}
      </button>
      {notice && <p role="status" aria-live="polite">{notice}</p>}
      {error && <p role="alert" aria-live="assertive">{error}</p>}
    </div>
  </>;
}
