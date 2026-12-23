import type { Metadata } from "next";
import { PrivacyPage } from "@/components/pages";
export const metadata: Metadata = { title: "Privacy", description: "What we collect when you sell us your Tesla, who sees it, and how to delete it.", alternates: { canonical: "/privacy" } };
export default function Page() { return <PrivacyPage />; }
