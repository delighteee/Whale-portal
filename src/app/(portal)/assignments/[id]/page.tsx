import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileText } from "lucide-react";
import { SessionDate } from "@/components/session-date";
import { getAssignment, getClass, getPortal } from "@/lib/portal";

export default async function AssignmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [portal, assignment] = await Promise.all([getPortal(), getAssignment(id)]);
  if (!assignment) notFound();
  const session = assignment.class_id ? await getClass(assignment.class_id) : null;

  return <>
    <Link href="/assignments" className="back-link"><ArrowLeft size={16} aria-hidden /> Assignments</Link>
    <header className="page-header">
      <h1>{assignment.title}</h1>
      {assignment.due_at && <p>Due <SessionDate start={assignment.due_at} zone={portal.timeZone} /></p>}
      {session && <Link className="inline-link" href={`/classes/${session.id}`}>{session.title}</Link>}
    </header>
    <section className="detail-card">
      <h2>Instructions</h2>
      <p className="instructions">{assignment.instructions}</p>
      {assignment.attachment_path && <a className="button" href={`/api/media/attachment/${id}`}><FileText size={17} aria-hidden /> Open attachment</a>}
    </section>
  </>;
}
