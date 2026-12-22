"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { getClass, getPortal } from "@/lib/portal";

export async function setRsvp(id: string, confirmed: boolean): Promise<{ error?: string }> {
  const [portal, session] = await Promise.all([getPortal(), getClass(id)]);
  if (!session || session.status === "cancelled" || Date.parse(session.starts_at) <= Date.parse(portal.now)) {
    return { error: "RSVP is closed for this class." };
  }

  if (portal.demo) {
    const store = await cookies();
    store.set(`demo-rsvp-${id}`, confirmed ? "yes" : "no", { httpOnly: true, sameSite: "lax", path: "/" });
  } else {
    const { error } = await portal.db.rpc("set_class_rsvp", { target_class: id, attending: confirmed });
    if (error) return { error: "Could not save your RSVP. Check your enrollment and try again." };
  }
  revalidatePath(`/classes/${id}`);
  return {};
}
