import { notFound } from "next/navigation";
import { DeskCar } from "@/components/desk";
import { needStaff } from "@/server/auth";
import { deskView, Oops } from "@/server/cars";
export const metadata = { title: "Car on the desk" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await needStaff();
  const view = await deskView((await params).id).catch((e) => { if (e instanceof Oops) notFound(); throw e; });
  return <DeskCar view={view} />;
}
