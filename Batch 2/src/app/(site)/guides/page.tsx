import type { Metadata } from "next";
import { GuidesPage } from "@/components/more-pages";
export const metadata: Metadata = { title: "Guides for selling a Tesla", description: "Short guides on FSD, battery health, price, trade-ins, inspections and California paperwork for Tesla owners who want to sell.", alternates: { canonical: "/guides" } };
export default function Page() { return <GuidesPage />; }
