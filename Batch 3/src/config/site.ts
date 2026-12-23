/**
 * Every business fact the site shows lives here. Change it once, it changes everywhere.
 * Items marked CONFIRM were chosen as defaults and need the owner's yes before launch.
 */
export const site = {
  name: "EV Offramp", // CONFIRM: working name
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  region: "Southern California",
  /** The number sellers call. Set by the owner on December 22, 2026, for now. null hides every call button. */
  phone: "(714) 707-2206" as string | null,
  /** Shown once a real inbox exists. */
  email: null as string | null,
  timeZone: "America/Los_Angeles",
  /** How long a firm offer stays open, in days. CONFIRM */
  offerDays: 7,
  /** Reply promise shown to sellers. CONFIRM */
  replyPromise: "one business day",
  replyShort: "1 business day",
  counties: ["Los Angeles", "Orange", "Riverside", "San Bernardino", "San Diego", "Ventura"], // CONFIRM
} as const;

/** The licensed dealers who buy the cars. License numbers print in the footer when filled in. */
export const dealers = {
  superior: { name: "Superior Auto Sales Inc", city: "San Bernardino", license: null as string | null },
  dz: { name: "DZ Motors", city: null as string | null, license: null as string | null },
} as const;
/** Opens the phone app. */
export const tel = (n: string) => `tel:+1${n.replace(/\D/g, "")}`;
export type Dealer = keyof typeof dealers;

/** Inspection places. Turn one off with enabled: false. */
export const places = {
  superior: { label: "Superior Auto Sales", detail: "San Bernardino", enabled: true, needsAddress: false },
  mobile: { label: "We come to you", detail: "Home or work in our service area", enabled: true, needsAddress: true }, // CONFIRM
  dz: { label: "DZ Motors", detail: "Address to be added", enabled: false, needsAddress: false },
} as const;
export type Place = keyof typeof places;

/** Inspections are by appointment only. Sellers say which days and part of the day suit them, and a buyer sets the time. */
export const dayParts = { morning: "Morning", afternoon: "Afternoon", evening: "Evening", any: "Any time" } as const;
export type DayPart = keyof typeof dayParts;
