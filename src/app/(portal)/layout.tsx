import { Brand, MobileCoordinatorLink, Navigation } from "@/components/navigation";
import { getPortal } from "@/lib/portal";
import { signOut } from "@/app/sign-in/actions";

export const dynamic = "force-dynamic";

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const portal = await getPortal();
  return <div className="portal">
    <a href="#main" className="skip-link">Skip to content</a>
    <header className="portal-header">
      <div className="portal-header-inner">
        <Brand />
        <Navigation coordinator={portal.coordinator} />
        <div className="portal-account">
          <span>{portal.cohort}</span>
          {portal.demo ? <small>Local preview</small> : <form action={signOut}><button className="text-action">Sign out</button></form>}
          {portal.coordinator && <MobileCoordinatorLink />}
        </div>
      </div>
    </header>
    <main id="main" className="main" tabIndex={-1}>{children}</main>
  </div>;
}
