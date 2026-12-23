import { createRoot } from "react-dom/client";
import { Toaster } from "sonner";
import { AccountList } from "@/components/account-list";
import { Footer, Header } from "@/components/chrome";
import { CallBar } from "@/components/call-bar";
import { DeskBoard, DeskCar, GuideEditor, Inbox } from "@/components/desk";
import { AboutPage, ContactPage, CreditsPage, GuidePage, GuidesPage, LocalPage, LocationsPage, SellHubPage } from "@/components/more-pages";
import { BestPlacePage, FsdPage, Home, HowPage, LoanPage, ModelPage, PrivacyPage, QuestionsPage, TermsPage } from "@/components/pages";
import { Backdrop } from "@/components/roads";
import { SellForm } from "@/components/sell-form";
import { SellerCar } from "@/components/seller-car";
import { guideKeys, type GuideKey } from "@/config/guides";
import { areas, type AreaKey } from "@/config/places-we-serve";
import { modelKeys, type ModelKey } from "@/lib/tesla";
import * as back from "./backend";
import Link, { usePath } from "./next";

const content: Record<string, () => React.ReactNode> = { "/": () => <Home />, "/how-it-works": () => <HowPage />, "/does-my-tesla-have-fsd": () => <FsdPage />, "/best-place-to-sell-a-tesla": () => <BestPlacePage />, "/sell-tesla-with-loan-or-lease": () => <LoanPage />, "/questions": () => <QuestionsPage />, "/locations": () => <LocationsPage />, "/sell-my-tesla": () => <SellHubPage />, "/guides": () => <GuidesPage />, "/about": () => <AboutPage />, "/contact": () => <ContactPage />, ...Object.fromEntries(guideKeys.map((k: GuideKey) => [`/${k}`, () => <GuidePage key={k} guide={k} />])), "/privacy": () => <PrivacyPage />, "/terms": () => <TermsPage />, "/photo-credits": () => <CreditsPage /> };
const Gone = () => <div className="grid justify-items-start gap-4"><h1>That car isn&apos;t in this preview</h1><p>The preview starts fresh each time the page loads.</p><Link className="font-semibold underline" href="/account">Go to My cars</Link></div>;

function App() {
  const full = usePath(), [path, q] = full.split("?"), query = new URLSearchParams(q);
  const [, area, id] = path.split("/");
  let body: React.ReactNode, app = false;
  if (content[path]) body = content[path]();
  else if (area === "sell") body = <div className="wrap"><SellForm key={full} vin={query.get("vin") ?? ""} model={query.get("model") as ModelKey | null} /></div>;
  else if (area === "locations" && areas[id as AreaKey]) body = <LocalPage key={id} area={id as AreaKey} />;
  else if (area === "sell-my-tesla" && modelKeys.includes(id as ModelKey)) body = <ModelPage model={id as ModelKey} />;
  else {
    app = true;
    if (area === "account" && id) { const v = back.sellerOf(id); body = v ? <SellerCar key={id} view={v} /> : <Gone />; }
    else if (area === "account") body = <AccountList cars={back.myList()} />;
    else if (area === "desk" && id === "guide") body = <GuideEditor rows={[...back.guide]} rules={{ ...back.rules }} />;
    else if (area === "desk" && id === "inbox") body = <Inbox rows={[...back.inbox]} />;
    else if (area === "desk" && id) { const v = back.deskOf(id); body = v ? <DeskCar key={id + v.car.status + v.asked?.id} view={v} /> : <Gone />; }
    else if (area === "desk") body = <DeskBoard rows={back.board()} />;
    else body = <Gone />;
  }
  const now = area === "account" ? "/account" : path === "/desk/inbox" ? path : area === "desk" ? "/desk" : "/";
  return <div className="flex min-h-dvh flex-col"><Backdrop />
    <div className="bg-[#14201c] text-white"><div className="wrap flex flex-wrap items-center gap-x-2 gap-y-1 py-2 text-base"><p className="mr-auto pr-3">Preview v0.4.1. Sample cars and prices. Nothing is sent, and any 6 numbers work as the code.</p>
      {[["/", "Website"], ["/account", "Seller account"], ["/desk", "Buying desk"], ["/desk/inbox", "Messages"]].map(([h, t]) => <Link key={h} href={h} aria-current={now === h ? "page" : undefined} className="grid min-h-11 place-items-center rounded px-3 font-semibold underline underline-offset-4 aria-[current]:bg-[#ffc52e] aria-[current]:text-[#14201c] aria-[current]:no-underline">{t}</Link>)}</div></div>
    <Header signedIn={app} /><main id="main" className="grow">{app ? <div className="wrap py-8 sm:py-12">{body}</div> : body}</main><Footer />{!app && <CallBar />}<Toaster theme="dark" position="top-center" />
  </div>;
}
createRoot(document.getElementById("app")!).render(<App />);
