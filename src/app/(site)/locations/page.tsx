import type { Metadata } from "next";
import { LocationsPage } from "@/components/more-pages";
export const metadata: Metadata = { title: "Areas we serve in the Inland Empire", description: "Where we buy Teslas, from Montclair to Beaumont, with DMV Tesla counts, driving distance and local tips for 16 areas.", alternates: { canonical: "/locations" } };
export default function Page() { return <LocationsPage />; }
