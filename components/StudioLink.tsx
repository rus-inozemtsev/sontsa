/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { ArrowLeft } from "lucide-react";
import type { Locale } from "@/lib/locales";
import { STUDIO_URLS } from "@/lib/site";

/** Renders a link back to the site of the studio in the same language. */
export function StudioLink({ locale }: { locale: Locale }) {
  return (
    <a
      href={STUDIO_URLS[locale]}
      className="flex items-center gap-1 text-neutral-600 hover:text-neutral-950"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      plotno
    </a>
  );
}
