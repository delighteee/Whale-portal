import type { Assignment, ClassSession, ClassResources } from "./types";

export const demoNow = "2026-12-22T12:00:00Z";
const cohort_id = "whale-2026";
const time_zone = "Africa/Lagos";

export const demoClasses: ClassSession[] = [
  {
    id: "design-thinking",
    cohort_id, time_zone,
    title: "Design thinking for problem solving",
    topic: "Design thinking",
    summary: "Work through the five phases of design thinking and practice framing a problem around the people it affects.",
    starts_at: "2026-12-17T16:00:00Z",
    ends_at: "2026-12-17T17:30:00Z",
    status: "scheduled",
    live_url: null,
  },
  {
    id: "research-interviews",
    cohort_id, time_zone,
    title: "Listening with intent",
    topic: "User research",
    summary: "Practice writing interview questions and capture observations before jumping to conclusions.",
    starts_at: "2026-12-10T16:00:00Z",
    ends_at: "2026-12-10T17:30:00Z",
    status: "scheduled",
    live_url: null,
  },
  {
    id: "prototype-lab",
    cohort_id, time_zone,
    title: "Prototype lab",
    topic: "Prototyping",
    summary: "Bring your problem statement and turn one idea into a low-fidelity prototype you can test with a partner.",
    starts_at: "2027-01-07T16:00:00Z",
    ends_at: "2027-01-07T17:30:00Z",
    status: "scheduled",
    live_url: null,
  },
];

export const demoResources: ClassResources[] = [
  { class_id: "design-thinking", recording_state: "ready", mux_playback_id: null, slides_path: null },
  { class_id: "research-interviews", recording_state: "processing", mux_playback_id: null, slides_path: null },
];

export const demoAssignments: Assignment[] = [
  {
    id: "problem-statement",
    cohort_id,
    class_id: "design-thinking",
    title: "Write a problem statement",
    instructions: "Choose a challenge that came up in your research. In three sentences, describe who experiences the problem, what they need, and what evidence supports your framing. Bring a draft to the prototype lab.",
    due_at: "2027-01-05T17:00:00Z",
    attachment_path: null,
  },
];
