import Link from "next/link";
import { notFound } from "next/navigation";
import { AssignmentDraft, ScheduleDraft } from "@/components/coordinator/draft-forms";
import { MediaPreview } from "@/components/coordinator/media-preview";
import { RosterPreview } from "@/components/coordinator/roster-preview";
import { StudentInvites } from "@/components/coordinator/student-invites";
import { CoordinatorNav, coordinatorSections, StaffPanel } from "@/components/coordinator/ui";
import { SessionDate } from "@/components/session-date";
import {
  coordinatorAssignments, coordinatorAvailability, coordinatorClasses, coordinatorCohorts,
  coordinatorEnrollments, coordinatorMaterials, coordinatorNotifications, requireCoordinator,
} from "@/lib/coordinator";
import { enrollmentInvitationConfig } from "@/lib/enrollment-invitations";
import "../coordinator.css";

const sections = { enrollment: Enrollment, materials: Materials, assignments: Assignments, schedule: Schedule, notifications: Notifications };

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  return { title: coordinatorSections.find((item) => item.id === section)?.title ?? "Coordinator" };
}

export default async function CoordinatorSection({ params, searchParams }: {
  params: Promise<{ section: string }>;
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  const [{ section }, { status }] = await Promise.all([params, searchParams, requireCoordinator()]);
  const item = coordinatorSections.find((entry) => entry.id === section);
  if (!item) notFound();
  const Content = sections[item.id];
  return <div className="staff-page">
    <CoordinatorNav active={item.id} />
    <header className="page-header staff-heading">
      <h1>{item.title}</h1><p>{item.description}</p>
    </header>
    <Content status={status} />
  </div>;
}

async function Enrollment() {
  const [cohorts, enrollments] = await Promise.all([coordinatorCohorts(), coordinatorEnrollments()]);
  return <div className="staff-columns">
    <StaffPanel title="Invite students">
      {cohorts.length ? <StudentInvites cohorts={cohorts.map(({ id, name }) => ({ id, name }))}
        configured={Boolean(enrollmentInvitationConfig())} /> : <p>Add a cohort before inviting students.</p>}
    </StaffPanel>
    <div className="staff-stack">
      <StaffPanel title="Cohort membership">
        {cohorts.length ? <ul className="staff-records">{cohorts.map((cohort) => {
          const members = enrollments.filter((entry) => entry.cohort_id === cohort.id);
          const active = members.filter((entry) => entry.active).length;
          return <li key={cohort.id}><strong>{cohort.name}</strong>
            <span>{active} active · {members.length - active} inactive</span>
          </li>;
        })}</ul> : <p>No cohorts are set up yet.</p>}
      </StaffPanel>
      <StaffPanel title="Roster CSV preview">
        {cohorts.length ? <RosterPreview cohorts={cohorts.map(({ name }) => name)} /> : <p>Add a cohort before checking a roster.</p>}
      </StaffPanel>
    </div>
  </div>;
}

async function Materials() {
  const [classes, materials] = await Promise.all([coordinatorClasses(), coordinatorMaterials()]);
  const byClass = new Map(materials.map((item) => [item.class_id, item]));
  const eligible = classes.filter((session) => session.status !== "cancelled");
  return <div className="staff-columns">
    <StaffPanel title="Class materials status">
      {eligible.length ? <ul className="staff-records">{eligible.map((session) => {
        const material = byClass.get(session.id);
        const recording = material?.recording_state === "ready" ? "Ready" :
          material?.recording_state === "processing" ? "Processing" : "Missing";
        return <li key={session.id}>
          <strong>{session.title}</strong>
          <span>Recording: {recording} · Slides: {material?.hasSlides ? "Ready" : "Missing"}</span>
          {session.published_at
            ? <Link className="inline-link" href={`/classes/${session.id}`}>View class page</Link>
            : <span>Draft class</span>}
        </li>;
      })}</ul> : <p>No classes are available yet.</p>}
    </StaffPanel>
    <StaffPanel title="Preview a Zoho export">
      <MediaPreview classes={eligible.map(({ id, title }) => ({ id, title }))} />
    </StaffPanel>
  </div>;
}

async function Assignments() {
  const [assignments, cohorts, classes] = await Promise.all([coordinatorAssignments(), coordinatorCohorts(), coordinatorClasses()]);
  const cohortNames = new Map(cohorts.map(({ id, name }) => [id, name]));
  return <div className="staff-columns">
    <StaffPanel title="Assignment library">
      {assignments.length ? <ul className="staff-records">{assignments.map((assignment) => <li key={assignment.id}>
        <strong>{assignment.title}</strong>
        <span>{assignment.published_at ? "Published" : "Draft"} · {cohortNames.get(assignment.cohort_id)} · {assignment.whole_cohort ? "Whole cohort" : "Selected fellows"}</span>
        {assignment.published_at && <Link href={`/assignments/${assignment.id}`} className="inline-link">View assignment</Link>}
      </li>)}</ul> : <p>No assignments are available yet.</p>}
    </StaffPanel>
    <StaffPanel title="Draft an assignment">
      {cohorts.length ? <AssignmentDraft cohorts={cohorts.map(({ id, name }) => ({ id, name }))}
        classes={classes.filter(({ status }) => status !== "cancelled").map(({ id, cohort_id, title }) => ({ id, cohort_id, title }))} />
        : <p>Add a cohort before drafting an assignment.</p>}
    </StaffPanel>
  </div>;
}

const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function displayWindows(windows: string) {
  if (windows === "{}") return "Blackout";
  const ranges = Array.from(windows.matchAll(/\[(\d+),(\d+)\)/g));
  const time = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
  return ranges.map(([, start, end]) => `${time(Number(start))}–${time(Number(end))}`).join(", ") || "Custom hours";
}

async function Schedule() {
  const [classes, cohorts, { instructors, weekly, overrides }] = await Promise.all([
    coordinatorClasses(), coordinatorCohorts(), coordinatorAvailability(),
  ]);
  return <div className="staff-columns">
    <div className="staff-stack">
      <StaffPanel title="Class schedule">
        {classes.length ? <ul className="staff-records">{classes.map((session) => <li key={session.id}>
          <strong>{session.title}</strong>
          <span><SessionDate start={session.starts_at} end={session.ends_at} zone={session.time_zone} /></span>
          <span>{session.status === "cancelled" ? "Cancelled" : session.published_at ? "Published" : "Draft"}</span>
        </li>)}</ul> : <p>No classes have been scheduled.</p>}
      </StaffPanel>
      <StaffPanel title="Instructor availability">
        {instructors.length ? <ul className="staff-records">{instructors.map((instructor) => <li key={instructor.id}>
          <strong>{instructor.name}</strong>
          <span>{instructor.time_zone}</span>
          {weekly.filter((window) => window.instructor_id === instructor.id).map((window) => (
            <span key={`${window.iso_weekday}:${window.opens_at}`}>{weekdays[window.iso_weekday - 1]} {window.opens_at.slice(0, 5)}–{window.closes_at.slice(0, 5)}</span>
          ))}
          {overrides.filter((item) => item.instructor_id === instructor.id).map((item) => (
            <span key={item.local_date}>{item.local_date} · {displayWindows(item.windows)}</span>
          ))}
        </li>)}</ul> : <p>No instructors are set up yet.</p>}
      </StaffPanel>
    </div>
    <StaffPanel title="Plan a class">
      {cohorts.length && instructors.length ? <ScheduleDraft cohorts={cohorts.map(({ id, name }) => ({ id, name }))} instructors={instructors} />
        : <p>Add a cohort and an instructor before planning a class.</p>}
    </StaffPanel>
  </div>;
}

const notificationLabels: Record<string, string> = {
  rsvp_confirmed: "RSVP confirmation", rsvp_withdrawn: "RSVP withdrawal",
  class_rescheduled: "Class rescheduled", class_cancelled: "Class cancellation",
};

async function Notifications({ status }: { status?: string | string[] }) {
  const filter = status === "failed" || status === "pending" || status === "sent" ? status : undefined;
  const [notifications, classes] = await Promise.all([coordinatorNotifications(filter), coordinatorClasses()]);
  const titles = new Map(classes.map(({ id, title }) => [id, title]));
  return <StaffPanel title="Recent email delivery">
    <nav className="staff-nav staff-filters" aria-label="Delivery status">
      {([[undefined, "All"], ["pending", "Queued"], ["sent", "Sent"], ["failed", "Failed"]] as const).map(([key, label]) =>
        <Link key={label} href={{ pathname: "/coordinator/notifications", query: key ? { status: key } : {} }}
          aria-current={filter === key ? "page" : undefined}>{label}</Link>)}
    </nav>
    {notifications.length ? <ul className="staff-records">{notifications.map((item) => <li key={item.id}>
      <strong>{notificationLabels[item.kind]} · {titles.get(item.class_id) ?? "Class"}</strong>
      <span className={item.status === "failed" ? "error-message" : undefined}>{item.status === "pending" ? "Queued" : item.status === "failed" ? "Failed" : "Sent"} · {item.attempts} {item.attempts === 1 ? "attempt" : "attempts"}</span>
      <span><SessionDate start={item.created_at} zone="UTC" /></span>
      {item.last_error && <span className="error-message">{item.last_error}</span>}
    </li>)}</ul> : <p>No email delivery records match this view.</p>}
  </StaffPanel>;
}
