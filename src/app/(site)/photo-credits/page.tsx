import type { Metadata } from "next";
import { CreditsPage } from "@/components/more-pages";
export const metadata: Metadata = { title: "Photo credits", description: "Who took the photos on this site, the license each one is shared under, and what we changed.", alternates: { canonical: "/photo-credits" } };
export default function Page() { return <CreditsPage />; }
