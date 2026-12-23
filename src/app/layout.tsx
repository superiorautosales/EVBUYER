import "@fontsource-variable/overpass/wght.css";
import "@fontsource-variable/overpass-mono/wght.css";
import "@fontsource-variable/atkinson-hyperlegible-next/wght.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { Backdrop } from "@/components/roads";
import { site } from "@/config/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `Sell your Tesla in Southern California | ${site.name}`, template: `%s | ${site.name}` },
  description: "Get a real offer for your Tesla from licensed Southern California dealers. We price FSD and Enhanced Autopilot, and you can counter.",
  openGraph: { siteName: site.name, type: "website", locale: "en_US" },
  robots: process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production" ? { index: false, follow: false } : undefined,
};
export const viewport: Viewport = { themeColor: "#06110e", colorScheme: "dark" };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body className="flex min-h-dvh flex-col"><Backdrop />{children}<Toaster theme="dark" position="top-center" toastOptions={{ style: { fontFamily: "var(--font-body)", fontSize: "1rem" } }} /></body></html>;
}
