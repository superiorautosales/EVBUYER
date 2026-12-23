"use client";
import { Button } from "@/components/ui/button";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <main className="wrap grid justify-items-start gap-5 py-20"><h1>This page didn&apos;t load</h1><p>Something failed on our side. Your saved information is safe.</p><Button look="exit" onClick={reset}>Try again</Button></main>;
}
