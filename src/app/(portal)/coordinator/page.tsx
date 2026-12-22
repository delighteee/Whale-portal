import { notFound } from "next/navigation";
import { getPortal } from "@/lib/portal";

export const metadata = { title: "Coordinator" };

export default async function Coordinator() {
  const portal = await getPortal();
  if (!portal.coordinator) notFound();

  return <>
    <header className="page-header"><h1>Coordinator workspace</h1><p>Publishing and scheduling workflows planned for this workspace.</p></header>
    <ul className="workflows">
      <li><strong>Enrollment</strong><span>Preview roster CSV errors, import enrollments, and deactivate memberships.</span></li>
      <li><strong>Class materials</strong><span>Export a recording from Zoho Meeting, upload it to Mux, and publish it alongside the slides.</span></li>
      <li><strong>Assignments</strong><span>Publish instructions and PDFs to a cohort or selected fellows.</span></li>
      <li><strong>Schedule</strong><span>Maintain instructor availability, publish class times, and add Zoho join links.</span></li>
      <li><strong>Notifications</strong><span>Review queued emails and delivery failures.</span></li>
    </ul>
  </>;
}
