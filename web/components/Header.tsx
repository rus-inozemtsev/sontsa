/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 */
import Link from "next/link";
import type { ReactNode } from "react";
import {
  BRAND_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
  TOUCH_AREA_CLASS,
} from "@/components/ButtonLink";
import { Logo } from "@/components/Logo";
import { StudioLink } from "@/components/StudioLink";
import type { Content } from "@/lib/content";
import { LOCALES } from "@/lib/locales";
import { DOCS_URLS, EDITOR_PATH } from "@/lib/site";

type HeaderProps = {
  content: Content;
  languages: ReactNode;
  isLanding: boolean;
};

/**
 * Renders the header of a page.
 *
 * - shows links to the main page and to the studio, with the stage of the product between them
 * - shows the link to the documentation in lower case and the language switcher
 * - shows the button that opens the editor in the browser
 * - on a narrow screen — uses two rows and puts the button with a short name into the first one, on the landing page in the color of the product
 * - on the narrowest screen — hides the link to the studio
 */
export function Header({ content, languages, isLanding }: HeaderProps) {
  const { locale, stage, docs, openEditor, openEditorShort } = content;
  const editorUrl = `${EDITOR_PATH}?lang=${locale}`;
  return (
    <header className="flex shrink-0 flex-col gap-4 md:flex-row md:items-center md:gap-8">
      <div className="flex items-center justify-between gap-1">
        <div className="flex items-center gap-2">
          <Link href={LOCALES[locale].path}>
            <Logo />
          </Link>
          <span className="rounded-full border border-brand-text px-2 py-0.5 text-xs font-semibold text-brand-text">
            {stage}
          </span>
          <span className="max-xs:hidden">
            <StudioLink locale={locale} />
          </span>
        </div>
        <a
          href={editorUrl}
          aria-label={openEditor}
          className={`max-xs:px-3 md:hidden ${isLanding ? BRAND_BUTTON_CLASS : SECONDARY_BUTTON_CLASS}`}
        >
          {openEditorShort}
        </a>
      </div>
      <div className="flex flex-1 items-center justify-between gap-6">
        <a
          href={DOCS_URLS[locale]}
          className={`text-base underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-foreground/30 ${TOUCH_AREA_CLASS}`}
        >
          {docs.toLocaleLowerCase(locale)}
        </a>
        <div className="flex items-center gap-6">
          {languages}
          <a
            href={editorUrl}
            className={`max-md:hidden ${SECONDARY_BUTTON_CLASS}`}
          >
            {openEditor}
          </a>
        </div>
      </div>
    </header>
  );
}
