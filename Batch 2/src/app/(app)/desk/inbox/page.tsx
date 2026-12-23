import { Inbox } from "@/components/desk";
import { needStaff } from "@/server/auth";
import { inboxList } from "@/server/cars";
export const metadata = { title: "Website messages" };
export default async function Page() { await needStaff(); return <Inbox rows={await inboxList()} />; }
