import type { Metadata } from "next";
import { AboutPage } from "@/components/more-pages";
export const metadata: Metadata = { title: "About us", description: "Who buys your Tesla, why we only buy Teslas, and what happens to the car after you sell it.", alternates: { canonical: "/about" } };
export default function Page() { return <AboutPage />; }
