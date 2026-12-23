import type { Metadata } from "next";
import { LoanPage } from "@/components/pages";
export const metadata: Metadata = { title: "Sell a Tesla with a loan or lease", description: "How the payoff works when you sell a financed Tesla in California, and the two questions to ask your leasing company.", alternates: { canonical: "/sell-tesla-with-loan-or-lease" } };
export default function Page() { return <LoanPage />; }
