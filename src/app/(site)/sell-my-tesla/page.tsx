import type { Metadata } from "next";
import { SellHubPage } from "@/components/more-pages";
export const metadata: Metadata = { title: "Sell my Tesla: Model 3, Y, S, X or Cybertruck", description: "Pick your Tesla to see what buyers check, or start with your situation: what it's worth, a loan or lease, a trade-in, or damage.", alternates: { canonical: "/sell-my-tesla" } };
export default function Page() { return <SellHubPage />; }
