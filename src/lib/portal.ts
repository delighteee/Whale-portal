import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient, isDemo } from "./supabase";
import { demoAssignments, demoClasses, demoNow, demoResources } from "./demo";
import type { Assignment, ClassSession, ClassResources } from "./types";

export const getPortal = cache(async () => {
  if (isDemo()) {
    return { demo: true as const, now: demoNow, coordinator: true, cohort: "WHALE 2026", timeZone: "Africa/Lagos" };
  }

  const db = await createClient();
  const { data, error } = await db.auth.getClaims();
  if (error || !data?.claims.sub) redirect("/sign-in");

  const [memberships, staff] = await Promise.all([
    db.from("cohort_memberships").select("cohort_id").eq("user_id", data.claims.sub).eq("active", true),
    db.from("coordinators").select("user_id").maybeSingle(),
  ]);
  if (memberships.error || staff.error) throw new Error("Could not check portal access.");
  const ids = memberships.data.map(({ cohort_id }) => cohort_id);
  if (!ids.length && !staff.data) redirect("/sign-in?status=enrollment");

  const cohorts = ids.length
    ? await db.from("cohorts").select("name,time_zone").in("id", ids).order("name")
    : { data: [], error: null };
  if (cohorts.error) throw new Error("Could not load cohorts.");
  return {
    demo: false as const,
    db,
    userId: data.claims.sub,
    now: new Date().toISOString(),
    coordinator: Boolean(staff.data),
    cohort: cohorts.data.length === 1 ? cohorts.data[0].name : cohorts.data.length ? "Your cohorts" : "Coordinator",
    timeZone: cohorts.data[0]?.time_zone ?? "UTC",
  };
});

const classFields = "id,cohort_id,title,topic,summary,starts_at,ends_at,time_zone,status,live_url";
const assignmentFields = "id,cohort_id,class_id,title,instructions,due_at,attachment_path";

export async function listClasses(): Promise<ClassSession[]> {
  const portal = await getPortal();
  if (portal.demo) return [...demoClasses].sort((a, b) => b.starts_at.localeCompare(a.starts_at));
  const { data, error } = await portal.db.from("classes").select(classFields)
    .not("published_at", "is", null).order("starts_at", { ascending: false });
  if (error) throw new Error("Could not load classes.");
  return data;
}

export async function getClass(id: string): Promise<ClassSession | null> {
  const portal = await getPortal();
  if (portal.demo) return demoClasses.find((session) => session.id === id) ?? null;
  if (!isUuid(id)) return null;
  const { data, error } = await portal.db.from("classes").select(classFields)
    .eq("id", id).not("published_at", "is", null).maybeSingle();
  if (error) throw new Error("Could not load class.");
  return data;
}

export async function getResources(id: string): Promise<ClassResources | null> {
  const portal = await getPortal();
  if (portal.demo) return demoResources.find((resource) => resource.class_id === id) ?? null;
  if (!isUuid(id)) return null;
  const { data, error } = await portal.db.from("class_resources").select(
    "class_id,recording_state,mux_playback_id,slides_path",
  ).eq("class_id", id).maybeSingle();
  if (error) throw new Error("Could not load resources.");
  return data;
}

export async function listAssignments(classId?: string): Promise<Assignment[]> {
  const portal = await getPortal();
  if (portal.demo) return demoAssignments.filter((assignment) => !classId || assignment.class_id === classId);
  const query = portal.db.from("assignments").select(assignmentFields).not("published_at", "is", null);
  if (classId) query.eq("class_id", classId);
  const { data, error } = await query.order("due_at", { nullsFirst: false }).order("id");
  if (error) throw new Error("Could not load assignments.");
  return data;
}

export async function getAssignment(id: string): Promise<Assignment | null> {
  const portal = await getPortal();
  if (portal.demo) return demoAssignments.find((assignment) => assignment.id === id) ?? null;
  if (!isUuid(id)) return null;
  const { data, error } = await portal.db.from("assignments").select(assignmentFields)
    .eq("id", id).not("published_at", "is", null).maybeSingle();
  if (error) throw new Error("Could not load assignment.");
  return data;
}

export function isUuid(id: string) {
  return /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id);
}
