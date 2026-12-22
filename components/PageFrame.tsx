import Link from "next/link";
import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Logo } from "@/components/Logo";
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
 * - shows the header with a link to the main page and the language switcher
 * - shows the content and the footer
 */
export function PageFrame({ content, languages, children }: PageFrameProps) {
  return (
    <div className="flex min-h-svh flex-col gap-6 px-6 py-5 sm:px-10 sm:py-6 lg:px-16 lg:py-8">
      <header className="flex flex-wrap items-center justify-between gap-y-2">
        <Link href={LOCALES[content.locale].path}>
          <Logo />
        </Link>
        {languages}
      </header>
      {children}
      <Footer content={content} />
    </div>
  );
}
