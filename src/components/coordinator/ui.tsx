import Link from "next/link";
import { ArrowUpRight, CalendarDays, ClipboardCheck, Film, Mail, Users } from "lucide-react";

export const coordinatorSections = [
  { id: "enrollment", title: "Enrollment", icon: Users, description: "Review cohort membership and validate a roster CSV." },
  { id: "materials", title: "Class materials", icon: Film, description: "Review recordings and slides for each class." },
  { id: "assignments", title: "Assignments", icon: ClipboardCheck, description: "Draft work for a cohort or selected fellows." },
  { id: "schedule", title: "Schedule", icon: CalendarDays, description: "Review class times and instructor availability." },
  { id: "notifications", title: "Notifications", icon: Mail, description: "Check the email queue and investigate delivery failures." },
] as const;

export function CoordinatorNav({ active }: { active?: string }) {
  return <nav className="staff-nav" aria-label="Coordinator workspace">
    <Link href="/coordinator" aria-current={!active ? "page" : undefined}>Workspace</Link>
    {coordinatorSections.map((section) => <Link key={section.id} href={`/coordinator/${section.id}`}
      aria-current={active === section.id ? "page" : undefined}>{section.title}</Link>)}
  </nav>;
}

export function CoordinatorSections() {
  return <section aria-labelledby="staff-tools">
    <h2 id="staff-tools">Staff tools</h2>
    <ul className="staff-tools">
      {coordinatorSections.map(({ id, title, description, icon: Icon }) => <li key={id}>
        <Link href={`/coordinator/${id}`}>
          <Icon size={21} aria-hidden />
          <span><strong>{title}</strong><small>{description}</small></span>
          <ArrowUpRight size={17} aria-hidden />
        </Link>
      </li>)}
    </ul>
  </section>;
}

export function StaffPanel({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="staff-panel"><h2>{title}</h2>{children}</section>;
}
