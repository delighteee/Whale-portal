import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedPortal } from "./portal";
import { coordinatorSignInPath } from "./sign-in";

export const requireCoordinator = cache(async () => {
  const portal = await getAuthenticatedPortal();
  if (!portal) redirect(coordinatorSignInPath);
  if (!portal.coordinator) redirect(`${coordinatorSignInPath}?status=access`);
  return portal;
});

export async function coordinatorCohorts() {
  const portal = await requireCoordinator();
  const { data, error } = await portal.db.from("cohorts").select("id,name,time_zone").order("name");
  if (error) throw new Error("Could not load coordinator cohorts.");
  return data;
}

export async function coordinatorEnrollments() {
  const portal = await requireCoordinator();
  const { data, error } = await portal.db.from("cohort_memberships").select("cohort_id,active");
  if (error) throw new Error("Could not load enrollments.");
  return data;
}

export async function coordinatorClasses() {
  const portal = await requireCoordinator();
  const { data, error } = await portal.db.from("classes").select(
    "id,title,topic,cohort_id,instructor_id,starts_at,ends_at,time_zone,status,published_at",
  ).order("starts_at", { ascending: false });
  if (error) throw new Error("Could not load coordinator classes.");
  return data;
}

export async function coordinatorMaterials() {
  const portal = await requireCoordinator();
  const { data, error } = await portal.db.from("class_resources").select("class_id,recording_state,slides_path");
  if (error) throw new Error("Could not load class materials.");
  return data.map(({ class_id, recording_state, slides_path }) => ({ class_id, recording_state, hasSlides: Boolean(slides_path) }));
}

export async function coordinatorAssignments() {
  const portal = await requireCoordinator();
  const { data, error } = await portal.db.from("assignments").select(
    "id,title,cohort_id,class_id,due_at,whole_cohort,published_at,attachment_path",
  ).order("due_at", { nullsFirst: false });
  if (error) throw new Error("Could not load coordinator assignments.");
  return data;
}

export async function coordinatorAvailability() {
  const portal = await requireCoordinator();
  const [instructors, weekly, overrides] = await Promise.all([
    portal.db.from("instructors").select("id,name,time_zone").order("name"),
    portal.db.from("instructor_weekly_windows").select("instructor_id,iso_weekday,opens_at,closes_at")
      .order("iso_weekday").order("opens_at"),
    portal.db.from("instructor_date_overrides").select("instructor_id,local_date,windows").order("local_date"),
  ]);
  if (instructors.error || weekly.error || overrides.error) throw new Error("Could not load instructor availability.");
  return { instructors: instructors.data, weekly: weekly.data, overrides: overrides.data };
}

export async function coordinatorNotifications(status?: "failed" | "pending" | "sent") {
  const portal = await requireCoordinator();

  const query = portal.db.from("notification_outbox").select(
    "id,class_id,kind,status,attempts,created_at,last_error",
  ).order("created_at", { ascending: false }).limit(50);
  if (status) query.eq("status", status);
  const { data, error } = await query;
  if (error) throw new Error("Could not load email delivery records.");
  return data;
}
