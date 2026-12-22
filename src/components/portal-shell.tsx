import { Brand, MobileCoordinatorLink, Navigation } from "@/components/navigation";
import { signOut, signOutCoordinator } from "@/app/sign-in/actions";

export function PortalShell({ children, portal, staff = false }: {
  children: React.ReactNode;
  portal: { cohort: string; demo: boolean; coordinator: boolean };
  staff?: boolean;
}) {
  const coordinatorLink = portal.coordinator || portal.demo;

  return <div className="portal">
    <a href="#main" className="skip-link">Skip to content</a>
    <header className="portal-header">
      <div className="portal-header-inner">
        <Brand />
        <Navigation coordinator={coordinatorLink} />
        <div className="portal-account">
          <span>{portal.cohort}</span>
          {portal.demo ? <small>Sample data</small> :
            <form action={staff ? signOutCoordinator : signOut}><button className="text-action">Sign out</button></form>}
          {coordinatorLink && <MobileCoordinatorLink />}
        </div>
      </div>
    </header>
    <main id="main" className="main" tabIndex={-1}>{children}</main>
  </div>;
}
