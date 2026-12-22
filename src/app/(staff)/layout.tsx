import { PortalShell } from "@/components/portal-shell";
import { requireCoordinator } from "@/lib/coordinator";

export const dynamic = "force-dynamic";

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  return <PortalShell portal={await requireCoordinator()} staff>{children}</PortalShell>;
}
