import type { Metadata } from "next";
import { Home } from "@/components/pages";
export const metadata: Metadata = { alternates: { canonical: "/" } };
export default function Page() { return <Home />; }
