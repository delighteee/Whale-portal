import { Brand, MobileCoordinatorLink, Navigation } from "@/components/navigation";
import { signOut, signOutCoordinator } from "@/app/sign-in/actions";

export function PortalShell({ children, portal, staff = false }: {
  children: React.ReactNode;
  portal: { cohort: string; demo: boolean; coordinator: boolean; profile: { name: string; email: string } };
  staff?: boolean;
}) {
  const coordinatorLink = portal.coordinator || portal.demo;
  const initials = portal.profile.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "F";

  return <div className="portal">
    <a href="#main" className="skip-link">Skip to content</a>
    <header className="portal-header">
      <div className="portal-header-inner">
        <Brand />
        <Navigation coordinator={coordinatorLink} />
        <div className="portal-account">
          <span>{portal.cohort}</span>
          <div className="portal-profile" aria-label="Signed-in profile">
            <span className="portal-avatar" aria-hidden>{initials}</span>
            <span className="portal-profile-copy">
              <strong>{portal.profile.name}</strong>
              <small>{portal.profile.email}</small>
            </span>
          </div>
          {portal.demo ? <small>Sample data</small> :
            <form action={staff ? signOutCoordinator : signOut}><button className="text-action">Sign out</button></form>}
          {coordinatorLink && <MobileCoordinatorLink />}
        </div>
      </div>
    </header>
    <main id="main" className="main" tabIndex={-1}>{children}</main>
  </div>;
}
