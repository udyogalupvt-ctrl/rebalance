import type { Program } from "@/data/content";
import { cn } from "@/lib/utils";

/** A program's price, with the full price struck through while a launch price runs. */
export function ProgramPrice({ program, size = "lg" }: { program: Program; size?: "sm" | "lg" }) {
  const small = size === "sm";
  return (
    <span
      className={cn(
        "flex shrink-0",
        small ? "flex-col items-end" : "flex-wrap items-baseline gap-x-3",
      )}
    >
      <span
        className={cn(
          "font-jakarta font-semibold tabular-nums leading-tight text-text",
          small ? "text-[17px]" : "text-[clamp(1.7rem,3vw,2.1rem)]",
        )}
      >
        {program.originalPrice && <span className="sr-only">Launch price </span>}
        {program.price}
      </span>
      {program.originalPrice && (
        <span
          className={cn(
            "font-jakarta tabular-nums text-text-muted",
            small ? "text-[13px]" : "text-[17px]",
          )}
        >
          <span className="sr-only">Regular price </span>
          <s>{program.originalPrice}</s>
        </span>
      )}
    </span>
  );
}
