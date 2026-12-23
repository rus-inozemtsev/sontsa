import type { Locale } from "@/lib/locales";
import { STUDIO_URLS } from "@/lib/site";

/** Renders a caption with a link to the site of the studio in the same language. */
export function StudioLink({ locale }: { locale: Locale }) {
  return (
    <a
      href={STUDIO_URLS[locale]}
      className="group -mx-3 -mt-2 -mb-3.5 px-3 py-4 text-xs leading-none text-neutral-600 hover:text-neutral-950"
    >
      by{" "}
      <span className="border-b border-neutral-950/25 group-hover:border-neutral-950">
        plotno
      </span>
    </a>
  );
}
