import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LocalPage } from "@/components/more-pages";
import { areaKeys, areaPath, areas, type AreaKey } from "@/config/places-we-serve";
type Props = { params: Promise<{ area: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => areaKeys.map((area) => ({ area }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { area } = await params, a = areas[area as AreaKey];
  return a ? { title: `Sell my Tesla in ${a.name}, CA`, description: a.meta, alternates: { canonical: areaPath(area as AreaKey) } } : {};
}
export default async function Page({ params }: Props) {
  const { area } = await params;
  if (!areaKeys.includes(area as AreaKey)) notFound();
  return <LocalPage area={area as AreaKey} />;
}
