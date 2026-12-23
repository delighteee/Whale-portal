import "server-only";
import { hasCoordinatorRole } from "./portal";

export const coordinatorSignInPath = "/coordinator/sign-in";
export const coordinatorSignInCookie = "whale-coordinator-sign-in";

export function signInPath(coordinator: boolean) {
  return coordinator ? coordinatorSignInPath : "/sign-in";
}

export async function signedInPath(
  db: Parameters<typeof hasCoordinatorRole>[0],
  userId: string,
  coordinator: boolean,
) {
  if (await hasCoordinatorRole(db, userId)) return "/coordinator";
  return coordinator ? `${coordinatorSignInPath}?status=access` : "/";
}
