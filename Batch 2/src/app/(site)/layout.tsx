import type { ReactNode } from "react";
import { CallBar } from "@/components/call-bar";
import { Footer, Header } from "@/components/chrome";
export default function Layout({ children }: { children: ReactNode }) {
  return <><Header /><main id="main">{children}</main><Footer /><CallBar /></>;
}
