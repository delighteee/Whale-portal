import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";
import type { ClassSession } from "@/lib/types";
import { SessionDate } from "./session-date";

export function ClassSessions({ sessions, activeId, query = "" }: {
  sessions: ClassSession[];
  activeId?: string;
  query?: string;
}) {
  return <aside className="class-sessions" id="class-sessions" aria-labelledby="class-sessions-heading">
    <div className="class-sessions-header">
      <h2 id="class-sessions-heading">Class sessions</h2>
      <span className="session-count">{sessions.length} {sessions.length === 1 ? "class" : "classes"}</span>
    </div>

    <form key={query} action="/archive" className="session-search" role="search">
      <label htmlFor="archive-search" className="sr-only">Search by title or topic</label>
      <input id="archive-search" name="q" type="search" enterKeyHint="search" defaultValue={query} placeholder="Search classes" />
      <button className="button" aria-label="Search classes"><Search size={17} aria-hidden /></button>
    </form>

    {query && <Link href="/archive" className="inline-link clear-search">Clear search</Link>}

    <nav aria-label="Class sessions">
      <ul className="session-list">
        {sessions.map((session) => {
          const active = session.id === activeId;
          return <li key={session.id}>
            <Link href={{ pathname: "/archive", query: { session: session.id, ...(query && { q: query }) }, hash: "main" }}
              aria-current={active ? "true" : undefined}>
              <span>
                <small><SessionDate start={session.starts_at} zone={session.time_zone} dateOnly /></small>
                <strong>{session.title}</strong>
              </span>
              <ChevronRight size={17} aria-hidden />
            </Link>
          </li>;
        })}
      </ul>
    </nav>
  </aside>;
}
