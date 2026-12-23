"use client";
import type { Icon } from "@tabler/icons-react";
import Image from "next/image";
import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { photos, type PhotoKey } from "@/lib/photo";

const box = "min-h-12 w-full rounded-md border-2 border-control bg-paper px-3.5 py-2 text-[1.0625rem] text-ink placeholder:text-muted aria-invalid:border-bad";

export function Problem({ id, children }: { id?: string; children?: ReactNode }) {
  return children ? <p id={id} className="mt-1.5 font-semibold text-bad">{children}</p> : null;
}

type Wrap = { label: string; hint?: ReactNode; error?: string; className?: string };
export function Field({ label, hint, error, className, ...p }: Wrap & ComponentProps<"input">) {
  const auto = useId(), id = p.id ?? auto;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-semibold">{label}</label>
      {hint && <p id={`${id}-h`} className="-mt-1 mb-1.5 text-base text-muted">{hint}</p>}
      <input {...p} id={id} className={box} aria-invalid={!!error} aria-describedby={cn(hint && `${id}-h`, error && `${id}-e`) || undefined} />
      <Problem id={`${id}-e`}>{error}</Problem>
    </div>
  );
}
export function Area({ label, hint, error, className, ...p }: Wrap & ComponentProps<"textarea">) {
  const auto = useId(), id = p.id ?? auto;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-semibold">{label}</label>
      {hint && <p id={`${id}-h`} className="-mt-1 mb-1.5 text-base text-muted">{hint}</p>}
      <textarea rows={3} {...p} id={id} className={box} aria-invalid={!!error} aria-describedby={cn(hint && `${id}-h`, error && `${id}-e`) || undefined} />
      <Problem id={`${id}-e`}>{error}</Problem>
    </div>
  );
}
export function Pick({ label, hint, error, className, children, ...p }: Wrap & ComponentProps<"select">) {
  const auto = useId(), id = p.id ?? auto;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-semibold">{label}</label>
      {hint && <p id={`${id}-h`} className="-mt-1 mb-1.5 text-base text-muted">{hint}</p>}
      <select {...p} id={id} className={box} aria-invalid={!!error} aria-describedby={cn(hint && `${id}-h`, error && `${id}-e`) || undefined}>{children}</select>
      <Problem id={`${id}-e`}>{error}</Problem>
    </div>
  );
}

/** Whole numbers only. Shows commas, returns a number or null. */
export function NumberField({ value, onValue, unit, ...p }: Omit<Wrap & ComponentProps<"input">, "value" | "onChange"> & { value: number | null; onValue: (n: number | null) => void; unit?: "$" }) {
  return (
    <Field {...p} inputMode="numeric" autoComplete="off" value={value === null ? "" : (unit ?? "") + value.toLocaleString("en-US")}
      onChange={(e) => { const d = e.target.value.replace(/\D/g, "").slice(0, 7); onValue(d === "" ? null : Number(d)); }} />
  );
}

type Option<K extends string> = { key: K; name: ReactNode; help?: ReactNode; icon?: Icon; photo?: PhotoKey };
const pic = "mt-0.5 shrink-0 text-link";
const card = "relative flex cursor-pointer gap-2 rounded-lg border-2 border-line bg-paper p-3 sm:gap-3 sm:p-3.5 transition-colors hover:border-control has-checked:border-link has-checked:bg-[linear-gradient(140deg,color-mix(in_srgb,var(--sign)_12%,var(--paper)),var(--paper)_80%)] has-checked:shadow-[0_12px_26px_-18px_var(--sign)] has-focus-visible:outline-3 has-focus-visible:outline-exit has-focus-visible:outline-offset-2";
const tick = "mt-0.5 size-5 shrink-0 accent-[var(--link)]";

export function Choice<K extends string>({ legend, hint, options, value, onValue, error, cols = "sm:grid-cols-2", name }: { legend: string; hint?: ReactNode; options: Option<K>[]; value: K | null; onValue: (k: K) => void; error?: string; cols?: string; name: string }) {
  return (
    <fieldset aria-describedby={error ? `${name}-e` : undefined} data-field={name}>
      <legend className="mb-1.5 font-semibold">{legend}</legend>
      {hint && <div className="mb-2.5 text-base text-muted">{hint}</div>}
      <div className={cn("grid gap-2.5", cols)}>
        {options.map((o) => (
          <label key={o.key} className={cn(card, o.photo && "flex-wrap items-center pt-1")}>
            {o.photo && <Image src={`/img/${photos[o.photo].file}`} alt="" width={photos[o.photo].w} height={photos[o.photo].h} sizes="12rem" className="h-20 w-full object-contain sm:h-28" />}
            <input type="radio" name={name} className={tick} checked={value === o.key} onChange={() => onValue(o.key)} />
            {o.icon && <o.icon aria-hidden="true" size={26} stroke={1.6} className={pic} />}
            <span><span className="block font-semibold leading-snug">{o.name}</span>{o.help && <span className="mt-0.5 block text-base leading-snug text-muted">{o.help}</span>}</span>
          </label>
        ))}
      </div>
      <Problem id={`${name}-e`}>{error}</Problem>
    </fieldset>
  );
}
export function Checks<K extends string>({ legend, hint, options, value, onValue, cols = "sm:grid-cols-2" }: { legend: string; hint?: ReactNode; options: Option<K>[]; value: K[]; onValue: (k: K[]) => void; cols?: string }) {
  return (
    <fieldset>
      <legend className="mb-1.5 font-semibold">{legend}</legend>
      {hint && <p className="mb-2.5 text-base text-muted">{hint}</p>}
      <div className={cn("grid gap-2.5", cols)}>
        {options.map((o) => (
          <label key={o.key} className={cn(card, "items-center py-3")}>
            <input type="checkbox" className={cn(tick, "mt-0")} checked={value.includes(o.key)} onChange={(e) => onValue(e.target.checked ? [...value, o.key] : value.filter((k) => k !== o.key))} />
            {o.icon && <o.icon aria-hidden="true" size={24} stroke={1.6} className={cn(pic, "mt-0")} />}
            <span className="leading-snug">{o.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
