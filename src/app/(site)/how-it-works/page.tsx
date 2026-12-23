import type { Metadata } from "next";
import { HowPage } from "@/components/pages";
export const metadata: Metadata = { title: "How to sell your Tesla to us", description: "Five steps from your VIN to payment: tell us about the car, add photos, agree on a price, meet once, and get paid.", alternates: { canonical: "/how-it-works" } };
export default function Page() { return <HowPage />; }
