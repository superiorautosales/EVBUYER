import type { Metadata } from "next";
import { FsdPage } from "@/components/pages";
export const metadata: Metadata = { title: "Does my Tesla have FSD or Enhanced Autopilot?", description: "Find out in one minute whether your Tesla has FSD, Enhanced Autopilot or basic Autopilot, which computer it has, and what it means when you sell.", alternates: { canonical: "/does-my-tesla-have-fsd" } };
export default function Page() { return <FsdPage />; }
