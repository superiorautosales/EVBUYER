import Link from "next/link";
import { notFound } from "next/navigation";
import { SellerCar } from "@/components/seller-car";
import { needPerson } from "@/server/auth";
import { Oops, sellerView } from "@/server/cars";
export const metadata = { title: "Your car" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await needPerson(`/account/${id}`);
  const view = await sellerView(id, p.email).catch((e) => { if (e instanceof Oops) notFound(); throw e; });
  return <><Link href="/account" className="mb-3 inline-block py-1.5 font-semibold underline underline-offset-4">My cars</Link><SellerCar view={view} /></>;
}
