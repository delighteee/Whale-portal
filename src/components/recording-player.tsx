"use client";

import { useRef, useState } from "react";
import MuxPlayer, { type MuxPlayerRefAttributes } from "@mux/mux-player-react";
import { Play, RefreshCw } from "lucide-react";
import type { Playback } from "@/lib/types";

export function RecordingPlayer({ classId, title }: { classId: string; title: string }) {
  const [playback, setPlayback] = useState<Playback>();
  const [startTime, setStartTime] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const player = useRef<MuxPlayerRefAttributes>(null);

  async function loadPlayback() {
    setStartTime(player.current?.currentTime ?? 0);
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/media/playback/${classId}`, { cache: "no-store", redirect: "error" });
      if (!response.ok) throw new Error("Playback unavailable");
      setPlayback(await response.json());
    } catch {
      setError("Playback access is unavailable. Try again or sign in again.");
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
      {error && <p role="alert">{error}</p>}
    </div>
  </>;
}
