import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CoordinatorNav, CoordinatorSections, StaffPanel } from "@/components/coordinator/ui";
import { SessionDate } from "@/components/session-date";
import { coordinatorClasses, coordinatorMaterials, coordinatorNotifications, requireCoordinator } from "@/lib/coordinator";
import "./coordinator.css";

export const metadata = { title: "Coordinator" };

export default async function Coordinator() {
  const [portal, classes, materials, failed] = await Promise.all([
    requireCoordinator(), coordinatorClasses(), coordinatorMaterials(), coordinatorNotifications("failed"),
  ]);
  const now = Date.parse(portal.now);
  const published = classes.filter((session) => session.published_at && session.status !== "cancelled");
  const next = published.filter((session) => Date.parse(session.starts_at) > now)
    .sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at))[0];
  const past = published.filter((session) => Date.parse(session.ends_at) <= now);
  const byClass = new Map(materials.map((item) => [item.class_id, item]));
  const needsMaterials = past.filter((session) => {
    const entry = byClass.get(session.id);
    return entry?.recording_state !== "ready" || !entry.hasSlides;
  });

  return <div className="staff-page">
    <CoordinatorNav />
    <header className="page-header staff-heading">
      <h1>Coordinator workspace</h1>
    </header>
    <div className="staff-overview">
      <section className="feature staff-feature" aria-label="Next published class">
        <div className="feature-content">
          <p className="kicker">Next published class</p>
          <h2>{next?.title ?? "No upcoming classes"}</h2>
          {next && <p><SessionDate start={next.starts_at} end={next.ends_at} zone={next.time_zone} /></p>}
          <Link href="/coordinator/schedule" className="button button-light">Open schedule <ArrowRight size={16} aria-hidden /></Link>
        </div>
      </section>
      <StaffPanel title="Needs attention">
        <ul className="staff-status-list">
          <li><Link href="/coordinator/materials"><strong>{needsMaterials.length}</strong><span>Past classes awaiting materials</span><ArrowRight size={16} aria-hidden /></Link></li>
          <li><Link href="/coordinator/notifications?status=failed"><strong>{failed.length === 50 ? "50+" : failed.length}</strong><span>Email delivery failures</span><ArrowRight size={16} aria-hidden /></Link></li>
        </ul>
      </StaffPanel>
    </div>
    <CoordinatorSections />
  </div>;
}
