import { ListVideo } from "lucide-react";
import { ClassContent } from "@/components/class-content";
import { ClassSessions } from "@/components/class-sessions";
import { getPortal, listClasses } from "@/lib/portal";

export const metadata = { title: "Class archive" };

export default async function Archive({ searchParams }: {
  searchParams: Promise<{ q?: string | string[]; session?: string | string[] }>;
}) {
  const [portal, classes, params] = await Promise.all([getPortal(), listClasses(), searchParams]);
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const searchTerm = query.toLowerCase();
  const matches = classes.filter((session) =>
    Date.parse(session.ends_at) <= Date.parse(portal.now) && session.status !== "cancelled" &&
    [session.title, session.topic].some((text) => text.toLowerCase().includes(searchTerm)),
  );
  const active = matches.find((session) => session.id === params.session) ?? matches[0];

  return <>
    <header className="class-toolbar">
      <h1>Class archive</h1>
      <a className="inline-link browse-classes" href="#class-sessions"><ListVideo size={17} aria-hidden /> Browse classes</a>
    </header>
    {active ? <ClassContent session={active} titleLevel="h2"
      sessions={<ClassSessions sessions={matches} activeId={active.id} query={query} />} /> :
      <div className="class-layout">
        <p className="empty class-lesson">{query ? "No classes match your search." : "Past classes will appear here once published."}</p>
        <ClassSessions sessions={matches} query={query} />
      </div>}
  </>;
}
