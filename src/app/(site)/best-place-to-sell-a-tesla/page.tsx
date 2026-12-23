import type { Metadata } from "next";
import { BestPlacePage } from "@/components/pages";
export const metadata: Metadata = { title: "Best place to sell a Tesla: 4 ways compared", description: "Compare a Tesla-only buyer, a car-buying chain, trading in to Tesla, and selling it yourself, with what to ask each one.", alternates: { canonical: "/best-place-to-sell-a-tesla" } };
export default function Page() { return <BestPlacePage />; }
