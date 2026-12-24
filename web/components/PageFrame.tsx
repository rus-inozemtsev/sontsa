import Link from "next/link";
import type { ReactNode } from "react";
import { DownloadButton } from "@/components/DownloadButton";
import { Footer } from "@/components/Footer";
import { Logo } from "@/components/Logo";
import { StudioLink } from "@/components/StudioLink";
import type { Content } from "@/lib/content";
import { LOCALES } from "@/lib/locales";

type PageFrameProps = {
  content: Content;
  languages: ReactNode;
  children: ReactNode;
};

/**
 * Renders the frame of a secondary page.
 *
 * - shows the header with links to the main page and to the studio, and the language switcher
 * - on a desktop — shows the button that downloads the app in the header
 * - shows the content and the footer
 */
export function PageFrame({ content, languages, children }: PageFrameProps) {
  return (
    <div className="flex min-h-svh flex-col gap-6 px-6 py-5 sm:px-10 sm:py-6 lg:px-16 lg:py-8">
      <header className="flex flex-wrap items-center justify-between gap-y-2">
        <div className="flex items-center gap-2">
          <Link href={LOCALES[content.locale].path}>
            <Logo />
          </Link>
          <StudioLink locale={content.locale} />
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <div className="phone:hidden">
            <DownloadButton label={content.download} isSecondary />
          </div>
          {languages}
        </div>
      </header>
      {children}
      <Footer content={content} />
    </div>
  );
}
