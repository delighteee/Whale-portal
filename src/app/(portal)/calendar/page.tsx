import { CohortCalendar } from "@/components/cohort-calendar";
import { getPortal, listClasses } from "@/lib/portal";

export const metadata = { title: "Calendar" };

export default async function Calendar() {
  const [portal, sessions] = await Promise.all([getPortal(), listClasses()]);
  return <>
    <header className="page-header"><h1>Cohort calendar</h1><p>See your classes and open a session for dates, RSVP, and class materials.</p></header>
    <CohortCalendar sessions={sessions} now={portal.now} />
  </>;
}
