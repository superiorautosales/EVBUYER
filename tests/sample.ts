import type { CarForm } from "@/lib/form";
export const sample = (): CarForm => ({
  car: { vin: "5YJ3E1EA2KF317000", model: "model-3", year: 2019, trim: "Standard Range / RWD", miles: 30000, paint: "White", seats: "5", extras: [] },
  driving: { pkg: "fsd_owned", computer: "hw3", fsdMoved: "no" },
  condition: { wear: "good", issues: [], range: 215, notes: "" },
  ownership: { ownership: "owned", lender: "", payoff: null, zip: "91730", timing: "now" },
  contact: { asking: 25000, name: "Pat Rivera", email: "pat@example.com", phone: "", textsOk: false },
});
