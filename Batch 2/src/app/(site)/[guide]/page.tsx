import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePage } from "@/components/more-pages";
import { guideKeys, guides, type GuideKey } from "@/config/guides";
type Props = { params: Promise<{ guide: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => guideKeys.map((guide) => ({ guide }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { guide } = await params, g = guides[guide as GuideKey];
  return g ? { title: g.title, description: g.description, alternates: { canonical: `/${guide}` } } : {};
}
export default async function Page({ params }: Props) {
  const { guide } = await params;
  if (!guideKeys.includes(guide as GuideKey)) notFound();
  return <GuidePage guide={guide as GuideKey} />;
}
