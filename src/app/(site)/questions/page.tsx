import type { Metadata } from "next";
import { QuestionsPage } from "@/components/pages";
export const metadata: Metadata = { title: "Questions about selling your Tesla", description: "Answers on firm offers, counters, FSD value, loans, leases, smog checks and DMV paperwork.", alternates: { canonical: "/questions" } };
export default function Page() { return <QuestionsPage />; }
