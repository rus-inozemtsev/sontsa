import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import type { Content } from "@/lib/content";

type PageFrameProps = {
  content: Content;
  languages?: ReactNode;
  isLanding?: boolean;
  children: ReactNode;
};

/**
 * Renders the frame of a page.
 *
 * - limits the width of the page and centers it
 * - shows the header with the language switcher, which by default leads to the main pages
 * - shows the content and the footer
 */
export function PageFrame({
  content,
  languages,
  isLanding = false,
  children,
}: PageFrameProps) {
  const { locale } = content;
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-page flex-col p-gutter">
      <Header
        content={content}
        isLanding={isLanding}
        languages={
          languages ?? (
            <LanguageSwitcher current={locale} label={content.languages} />
          )
        }
      />
      {children}
      <Footer content={content} />
    </div>
  );
}
