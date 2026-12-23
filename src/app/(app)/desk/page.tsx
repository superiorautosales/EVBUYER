import { DeskBoard } from "@/components/desk";
import { needStaff } from "@/server/auth";
import { deskList } from "@/server/cars";
export const metadata = { title: "Buying desk" };
export default async function Page() { await needStaff(); return <DeskBoard rows={await deskList()} />; }
