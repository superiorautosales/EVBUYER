import type { Metadata } from "next";
import { ContactPage } from "@/components/more-pages";
export const metadata: Metadata = { title: "Contact us", description: "Call, send a message, or write to the buyer working on your Tesla. Inspections in San Bernardino are by appointment only.", alternates: { canonical: "/contact" } };
export default function Page() { return <ContactPage />; }
