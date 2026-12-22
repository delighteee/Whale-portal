import Link from "next/link";
import { ArrowUpRight, BookOpen, Play } from "lucide-react";
import type { Assignment, ClassSession } from "@/lib/types";
import { SessionDate } from "./session-date";

export function SessionRow({ session }: { session: ClassSession }) {
  return <li>
    <Link className="learning-row" href={`/classes/${session.id}`}>
      <span className="row-icon"><Play size={16} aria-hidden /></span>
      <span><strong>{session.title}</strong>
        <small>{session.topic} <span aria-hidden> / </span> <SessionDate start={session.starts_at} zone={session.time_zone} dateOnly /></small>
      </span>
      <ArrowUpRight size={19} aria-hidden className="row-arrow" />
    </Link>
  </li>;
}

export function AssignmentRow({ assignment, zone }: { assignment: Assignment; zone: string }) {
  return <li>
    <Link className="learning-row" href={`/assignments/${assignment.id}`}>
      <span className="row-icon"><BookOpen size={17} aria-hidden /></span>
      <span><strong>{assignment.title}</strong>
        <small>{assignment.due_at ? <>Due <SessionDate start={assignment.due_at} zone={zone} dateOnly /></> : "No due date"}</small>
      </span>
      <ArrowUpRight size={19} aria-hidden className="row-arrow" />
    </Link>
  </li>;
}
