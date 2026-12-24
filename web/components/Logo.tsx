import { Ornament } from "@/components/Ornament";
import { NAME } from "@/lib/site";

/** Renders the logo with the name of the product. */
export function Logo() {
  return (
    <span className="flex items-center gap-2.5 text-xl font-semibold tracking-tight">
      <svg
        viewBox="-3.5 -3.5 7 7"
        className="size-8 text-brand-text"
        aria-hidden="true"
      >
        <Ornament />
      </svg>
      {NAME}
    </span>
  );
}
