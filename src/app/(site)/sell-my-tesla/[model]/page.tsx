import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ModelPage } from "@/components/pages";
import { modelPages } from "@/config/content";
import { modelKeys, models, type ModelKey } from "@/lib/tesla";
type Props = { params: Promise<{ model: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => modelKeys.map((model) => ({ model }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const model = (await params).model as ModelKey;
  return models[model] ? { title: `Sell my Tesla ${models[model].name}`, description: modelPages[model].lede, alternates: { canonical: `/sell-my-tesla/${model}` } } : {};
}
export default async function Page({ params }: Props) {
  const { model } = await params;
  if (!modelKeys.includes(model as ModelKey)) notFound();
  return <ModelPage model={model as ModelKey} />;
}
