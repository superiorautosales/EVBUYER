import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const styles = cva(
  "btn inline-flex min-h-12 items-center justify-center gap-2 rounded-md px-5 py-2.5 text-center font-sign text-[1.0625rem] font-bold leading-tight no-underline transition-colors disabled:opacity-55",
  {
    variants: {
      look: {
        exit: "bg-exit text-on-exit hover:bg-[#ffd563]",
        sign: "bg-sign text-on-sign hover:bg-sign-deep",
        line: "border-2 border-control bg-paper text-ink hover:border-ink",
        ghost: "px-2 text-link underline decoration-2 underline-offset-4 hover:decoration-4",
        onsign: "border-2 border-on-sign text-on-sign hover:bg-sign-deep",
        bad: "border-2 border-bad text-bad hover:bg-bad-soft",
      },
      size: { base: "", small: "min-h-11 px-3.5 py-1.5 text-base" },
    },
    defaultVariants: { look: "sign", size: "base" },
  },
);
export function Button({ look, size, asChild, className, ...p }: ComponentProps<"button"> & VariantProps<typeof styles> & { asChild?: boolean }) {
  const C = asChild ? Slot.Root : "button";
  return <C {...(asChild ? {} : { type: "button" as const })} className={cn(styles({ look, size }), className)} {...p} />;
}
