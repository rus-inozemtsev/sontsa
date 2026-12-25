/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 */
import Link from "next/link";
import { TOUCH_AREA_CLASS } from "@/components/ButtonLink";
import { LANGUAGE_PATHS, type LanguagePaths, type Locale } from "@/lib/locales";

type LanguageSwitcherProps = {
  current: Locale;
  label: string;
  paths?: LanguagePaths;
};

/**
 * Renders links to the page in each language.
 *
 * - shows the code of each language
 * - underlines the current one
 */
export function LanguageSwitcher({
  current,
  label,
  paths = LANGUAGE_PATHS,
}: LanguageSwitcherProps) {
  return (
    <nav aria-label={label} className="flex gap-3 text-base">
      {Object.entries(paths).map(([locale, path]) => (
        <Link
          key={locale}
          href={path}
          hrefLang={locale}
          aria-current={locale === current ? "page" : undefined}
          className={`border-b border-transparent text-muted hover:text-foreground aria-[current=page]:border-foreground aria-[current=page]:text-foreground ${TOUCH_AREA_CLASS}`}
        >
          {locale}
        </Link>
      ))}
    </nav>
  );
}
