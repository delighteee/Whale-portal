import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { ArrowLeft, ListVideo } from "lucide-react";
import { ClassContent } from "@/components/class-content";
import { ClassSessions } from "@/components/class-sessions";
import { Rsvp } from "@/components/rsvp";
import { getClass, getPortal, listClasses } from "@/lib/portal";

export default async function ClassPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [portal, session] = await Promise.all([getPortal(), getClass(id)]);
  if (!session) notFound();

  const now = Date.parse(portal.now);
  const past = Date.parse(session.ends_at) <= now;
  const canRsvp = session.status !== "cancelled" && Date.parse(session.starts_at) > now;
  const showSessions = past && session.status !== "cancelled";
  const [confirmed, classes] = await Promise.all([
    canRsvp ? getConfirmed(id) : false,
    showSessions ? listClasses() : [],
  ]);
  const related = classes.filter((entry) => Date.parse(entry.ends_at) <= now && entry.status !== "cancelled");
  const attendance = !past && session.status !== "cancelled" && <section className="class-material">
    <h2>Attend the session</h2>
    {canRsvp && <Rsvp classId={id} confirmed={confirmed} demo={portal.demo} />}
    {session.live_url?.startsWith("https://") &&
      <a className="inline-link" href={session.live_url} rel="noreferrer">Join in Zoho Meeting</a>}
  </section>;

  return <>
    <div className="class-toolbar">
      <Link href={past ? "/archive" : "/calendar"} className="back-link"><ArrowLeft size={16} aria-hidden />{past ? "Class archive" : "Calendar"}</Link>
      {showSessions && <a className="inline-link browse-classes" href="#class-sessions"><ListVideo size={17} aria-hidden /> Browse classes</a>}
    </div>
    <ClassContent session={session} attendance={attendance}
      sessions={showSessions ? <ClassSessions sessions={related} activeId={id} /> : undefined} />
  </>;
}

async function getConfirmed(id: string) {
  const portal = await getPortal();
  if (portal.demo) return (await cookies()).get(`demo-rsvp-${id}`)?.value === "yes";

  const { data, error } = await portal.db.from("class_rsvps").select("confirmed")
    .eq("class_id", id).eq("user_id", portal.userId).maybeSingle();
  if (error) throw new Error("Could not load RSVP.");
  return data?.confirmed ?? false;
}
