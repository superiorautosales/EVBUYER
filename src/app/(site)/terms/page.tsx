import type { Metadata } from "next";
import { TermsPage } from "@/components/pages";
export const metadata: Metadata = { title: "Terms", description: "How estimates, offers and sales work on this site.", alternates: { canonical: "/terms" } };
export default function Page() { return <TermsPage />; }
