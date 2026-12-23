import { AccountList } from "@/components/account-list";
import { needPerson } from "@/server/auth";
import { myCars } from "@/server/cars";
export const metadata = { title: "My cars" };
export default async function Page() { const p = await needPerson(); return <AccountList cars={await myCars(p.email)} />; }
