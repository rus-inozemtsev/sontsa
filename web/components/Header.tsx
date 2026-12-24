/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { StudioLink } from "@/components/StudioLink";
import { LOCALES, type Locale } from "@/lib/locales";

type HeaderProps = { locale: Locale; languages: ReactNode };

/** Renders the header of a page with links to the main page and to the studio, and the language switcher. */
export function Header({ locale, languages }: HeaderProps) {
  return (
    <header className="flex h-10 shrink-0 items-center justify-between gap-3 sm:gap-6">
      <div className="flex items-center gap-2">
        <Link href={LOCALES[locale].path}>
          <Logo />
        </Link>
        <StudioLink locale={locale} />
      </div>
      {languages}
    </header>
  );
}
