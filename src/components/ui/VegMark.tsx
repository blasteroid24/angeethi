import { cn } from "@/lib/utils";

/** Indian food-labelling style veg / non-veg mark. */
export function VegMark({ veg, className }: { veg: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex size-4 shrink-0 items-center justify-center border-[1.5px]",
        veg ? "border-[#3f9a46]" : "border-[#9c3b22]",
        className,
      )}
      role="img"
      aria-label={veg ? "Vegetarian" : "Non-vegetarian"}
      title={veg ? "Vegetarian" : "Non-vegetarian"}
    >
      {veg ? (
        <span className="size-2 rounded-full bg-[#3f9a46]" />
      ) : (
        <span className="size-0 border-x-[4px] border-b-[7px] border-x-transparent border-b-[#9c3b22]" />
      )}
    </span>
  );
}
