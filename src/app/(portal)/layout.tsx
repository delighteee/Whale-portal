import { PortalShell } from "@/components/portal-shell";
import { getPortal } from "@/lib/portal";

export const dynamic = "force-dynamic";

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  return <PortalShell portal={await getPortal()}>{children}</PortalShell>;
}
