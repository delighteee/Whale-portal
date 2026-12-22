import { FileText, Video } from "lucide-react";
import { getPortal, getResources, listAssignments } from "@/lib/portal";
import type { ClassSession } from "@/lib/types";
import { AssignmentRow } from "./learning";
import { RecordingPlayer } from "./recording-player";
import { SessionDate } from "./session-date";

export async function ClassContent({ session, titleLevel = "h1", attendance, sessions }: {
  session: ClassSession;
  titleLevel?: "h1" | "h2";
  attendance?: React.ReactNode;
  sessions?: React.ReactNode;
}) {
  const cancelled = session.status === "cancelled";
  const [portal, resources, assignments] = await Promise.all([
    getPortal(),
    cancelled ? null : getResources(session.id),
    listAssignments(session.id),
  ]);
  const past = Date.parse(session.ends_at) <= Date.parse(portal.now);
  const demoRecording = portal.demo && resources?.recording_state === "ready";
  const pdf = demoRecording ? "/demo/design-thinking.pdf" : resources?.slides_path ? `/api/media/slides/${session.id}` : null;
  const Title = titleLevel;
  const ResourceHeading = titleLevel === "h1" ? "h2" : "h3";

  return <article className={sessions ? "class-content class-layout" : "class-content single-class"} aria-labelledby="class-title">
    <div className="class-lesson">
      {!cancelled && (past || resources?.recording_state) && <section className="class-recording" aria-label="Recording">
        {demoRecording ? <video controls playsInline preload="metadata" aria-label={`Sample replay: ${session.title}`}
          poster="/demo/replay-poster.png" src="/demo/replay.mp4">
          <track kind="captions" src="/demo/replay.vtt" srcLang="en" label="English" />
        </video> : resources?.recording_state === "ready"
          ? <RecordingPlayer key={session.id} classId={session.id} title={session.title} />
          : <div className="recording-placeholder">
            <Video size={28} aria-hidden />
            <p>{resources?.recording_state === "processing" ? "The recording is processing." : "The recording hasn’t been published yet."}</p>
          </div>}
      </section>}

      <header className="class-title-block">
        <p className="kicker class-topic">{session.topic}</p>
        <Title id="class-title" className="class-title">{session.title}</Title>
        <p className="class-date"><SessionDate start={session.starts_at} end={session.ends_at} zone={session.time_zone} /></p>
        {demoRecording && <p className="class-sample">Sample replay</p>}
        {session.summary && <p className="class-summary">{session.summary}</p>}
      </header>
    </div>

    {sessions}
    <div className="class-resources">
      {cancelled ? <p className="empty">This class has been cancelled.</p> : <>
        {attendance}
        <section className="class-material">
          <ResourceHeading>Slides</ResourceHeading>
          {pdf ? <a href={pdf} className="inline-link"><FileText size={17} aria-hidden /> Open slide deck (PDF)</a>
            : <p>The slides haven’t been published yet.</p>}
        </section>
      </>}
      {assignments.length > 0 && <section className="class-material">
        <ResourceHeading>Assignments</ResourceHeading>
        <ul className="learning-list">{assignments.map((assignment) =>
          <AssignmentRow key={assignment.id} assignment={assignment} zone={session.time_zone} />)}</ul>
      </section>}
    </div>
  </article>;
}
