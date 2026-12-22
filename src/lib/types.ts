export type ClassSession = {
  id: string;
  cohort_id: string;
  title: string;
  topic: string;
  summary: string;
  starts_at: string;
  ends_at: string;
  time_zone: string;
  status: "scheduled" | "cancelled";
  live_url: string | null;
};

export type ClassResources = {
  class_id: string;
  recording_state: "processing" | "ready" | null;
  mux_playback_id: string | null;
  slides_path: string | null;
};

export type Assignment = {
  id: string;
  cohort_id: string;
  class_id: string | null;
  title: string;
  instructions: string;
  due_at: string | null;
  attachment_path: string | null;
};

export type Playback = {
  playbackId: string;
  tokens: { playback: string; thumbnail: string; storyboard: string };
};
