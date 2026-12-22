import { AssignmentRow } from "@/components/learning";
import { getPortal, listAssignments } from "@/lib/portal";

export const metadata = { title: "Assignments" };

export default async function Assignments() {
  const [portal, assignments] = await Promise.all([getPortal(), listAssignments()]);
  return <>
    <header className="page-header"><h1>Assignments</h1><p>Find instructions, due dates, and attachments shared with you.</p></header>
    {assignments.length ? <ul className="learning-list">{assignments.map((assignment) =>
      <AssignmentRow key={assignment.id} assignment={assignment} zone={portal.timeZone} />)}</ul> :
      <p className="empty">No assignments have been shared with you.</p>}
  </>;
}
