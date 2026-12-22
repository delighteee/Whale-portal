import type { Metadata, Viewport } from "next";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "@fontsource-variable/ibarra-real-nova";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "WHALE Fellowship", template: "%s | WHALE Fellowship" },
  description: "Class recordings, assignments and the cohort schedule for Whale Fellowship.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#faf6eb" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
