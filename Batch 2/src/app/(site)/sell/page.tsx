import type { Metadata } from "next";
import { SellForm } from "@/components/sell-form";
import { modelKeys, type ModelKey } from "@/lib/tesla";
export const metadata: Metadata = { title: "Get an offer for your Tesla", description: "Five short steps: your car, its self-driving, its condition, who owns it, and your price.", alternates: { canonical: "/sell" } };
export default async function Page({ searchParams }: { searchParams: Promise<{ vin?: string | string[]; model?: string | string[] }> }) {
  const { vin, model } = await searchParams;
  return <div className="wrap"><SellForm vin={typeof vin === "string" ? vin.slice(0, 20) : ""} model={modelKeys.includes(model as ModelKey) ? (model as ModelKey) : null} /></div>;
}
