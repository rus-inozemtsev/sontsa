/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 */
import Link from "next/link";
import { LOCALES, type Locale } from "@/lib/locales";

type LanguageSwitcherProps = { current: Locale; label: string };

/**
 * Renders links to the page in each language.
 *
 * - shows the code of each language
 * - underlines the current one
 */
export function LanguageSwitcher({ current, label }: LanguageSwitcherProps) {
  return (
    <nav aria-label={label} className="flex gap-4">
      {Object.entries(LOCALES).map(([locale, { path }]) => (
        <Link
          key={locale}
          href={path}
          hrefLang={locale}
          aria-current={locale === current ? "page" : undefined}
          className="border-b border-transparent text-neutral-600 hover:text-neutral-950 aria-[current=page]:border-neutral-950 aria-[current=page]:text-neutral-950"
        >
          {locale}
        </Link>
      ))}
    </nav>
  );
}
