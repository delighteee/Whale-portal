"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Clapperboard, ClipboardList, House, Settings2 } from "lucide-react";

export function Brand() {
  return <a href="https://whalefellowship.com" className="brand">
    <Image src="/brand/whale-logo.png" alt="WHALE Fellowship home" width={158} height={38} unoptimized />
  </a>;
}

export function Navigation({ coordinator }: { coordinator: boolean }) {
  const path = usePathname();
  const links = [
    { href: "/", label: "Overview", icon: House, active: path === "/" },
    { href: "/archive", label: "Class archive", mobileLabel: "Classes", icon: Clapperboard, active: path === "/archive" || path.startsWith("/classes/") },
    { href: "/calendar", label: "Calendar", icon: CalendarDays, active: path === "/calendar" },
    { href: "/assignments", label: "Assignments", icon: ClipboardList, active: path.startsWith("/assignments") },
  ];
  if (coordinator) links.push({ href: "/coordinator", label: "Coordinator", icon: Settings2, active: path === "/coordinator" || path.startsWith("/coordinator/") });

  return <nav className="portal-nav" aria-label="Portal">
    {links.map(({ href, label, mobileLabel, icon: Icon, active }) =>
      <Link key={href} href={href} aria-current={active ? "location" : undefined}
        className={href === "/coordinator" ? "desktop-coordinator" : undefined}>
        <Icon size={18} aria-hidden />
        {mobileLabel ? <><span className="desktop-nav-label">{label}</span><span className="mobile-nav-label">{mobileLabel}</span></> : label}
      </Link>
    )}
  </nav>;
}

export function MobileCoordinatorLink() {
  const path = usePathname();
  return <Link className="mobile-coordinator" href="/coordinator" aria-label="Coordinator"
    aria-current={path === "/coordinator" || path.startsWith("/coordinator/") ? "location" : undefined}>
    <Settings2 size={21} aria-hidden />
  </Link>;
}
