/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { LINK_CLASS } from "@/components/ButtonLink";
import { Logo } from "@/components/Logo";
import { StudioLink } from "@/components/StudioLink";
import type { Content } from "@/lib/content";
import { LOCALES } from "@/lib/locales";
import { DOCS_URLS } from "@/lib/site";

type HeaderProps = { content: Content; languages: ReactNode };

/**
 * Renders the header of a page.
 *
 * - shows links to the main page and to the studio
 * - on a wide screen — shows the link to the documentation in lower case
 * - shows the language switcher
 */
export function Header({ content, languages }: HeaderProps) {
  const { locale, docs } = content;
  return (
    <header className="flex h-10 shrink-0 items-center gap-3 sm:gap-6">
      <div className="mr-auto flex items-center gap-2">
        <Link href={LOCALES[locale].path}>
          <Logo />
        </Link>
        <StudioLink locale={locale} />
      </div>
      <a
        href={DOCS_URLS[locale]}
        className={`hidden text-base sm:inline ${LINK_CLASS}`}
      >
        {docs.toLocaleLowerCase(locale)}
      </a>
      {languages}
    </header>
  );
}
