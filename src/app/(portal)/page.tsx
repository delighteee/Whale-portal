import Link from "next/link";
import { ArrowRight, CalendarDays, Play } from "lucide-react";
import { getPortal, listAssignments, listClasses } from "@/lib/portal";
import { AssignmentRow, SessionRow } from "@/components/learning";
import { SessionDate } from "@/components/session-date";

export default async function Overview() {
  const [portal, classes, assignments] = await Promise.all([getPortal(), listClasses(), listAssignments()]);
  const now = Date.parse(portal.now);
  const past = classes.filter((session) => Date.parse(session.ends_at) <= now && session.status !== "cancelled");
  const latest = past[0];
  const upcoming = classes.findLast((session) => Date.parse(session.ends_at) > now && session.status !== "cancelled");

  return <>
    <header className="page-header"><p className="kicker">{portal.cohort} / Fellow portal</p><h1>Your learning space.</h1>
      <p>Revisit a class, check your assignments, or plan for the next session.</p>
    </header>

    <div className="dashboard-grid">
      <section className="feature">
        <div className="feature-content">
          <p className="kicker">{latest ? "Latest class" : "Class archive"}</p>
          <h2>{latest?.title ?? "Your classes will appear here"}</h2>
          {latest && <p className="feature-topic">{latest.topic}</p>}
          <Link href={latest ? `/classes/${latest.id}` : "/archive"} className="button button-light">
            {latest && <Play size={16} aria-hidden />} {latest ? "Open class" : "Browse archive"}
          </Link>
        </div>
      </section>
      <section className="next-card">
        <span className="row-icon"><CalendarDays size={22} aria-hidden /></span>
        <p className="kicker">Next session</p>
        <h2>{upcoming?.title ?? "No upcoming classes"}</h2>
        {upcoming && <p><SessionDate start={upcoming.starts_at} end={upcoming.ends_at} zone={upcoming.time_zone} /></p>}
        <Link className="inline-link" href={upcoming ? `/classes/${upcoming.id}` : "/calendar"}>
          {upcoming ? "View session" : "Open calendar"} <ArrowRight size={16} aria-hidden />
        </Link>
      </section>
    </div>

    <div className="dashboard-grid dashboard-lists">
      <section>
        <div className="section-heading"><h2>Recent classes</h2><Link href="/archive" className="inline-link">Class archive <ArrowRight size={15} aria-hidden /></Link></div>
        {past.length ? <ul className="learning-list">{past.slice(0, 3).map((session) => <SessionRow key={session.id} session={session} />)}</ul> : <p className="empty">Past classes will appear here once published.</p>}
      </section>
      <section>
        <div className="section-heading"><h2>Assignments</h2></div>
        {assignments.length ? <ul className="learning-list">{assignments.slice(0, 3).map((assignment) => <AssignmentRow key={assignment.id} assignment={assignment} zone={portal.timeZone} />)}</ul> : <p className="empty">No assignments have been shared with you.</p>}
      </section>
    </div>
  </>;
}
