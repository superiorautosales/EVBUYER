import { GuideEditor } from "@/components/desk";
import { needStaff } from "@/server/auth";
import { getRules, guideRows } from "@/server/cars";
export const metadata = { title: "Price guide" };
export default async function Page() { await needStaff(); return <GuideEditor rows={await guideRows()} rules={await getRules()} />; }
