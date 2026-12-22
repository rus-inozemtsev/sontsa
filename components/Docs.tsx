/**
 * @see https://www.fumadocs.dev/docs/manual-installation/next
 * @see https://www.fumadocs.dev/docs/ui/layouts/docs
 * @see https://www.fumadocs.dev/docs/ui/layouts/root-provider
 */
import { i18nProvider } from "fumadocs-ui/i18n";
import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { RootProvider } from "fumadocs-ui/provider/next";
import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { translations } from "@/lib/i18n";
import { LOCALES, type Locale } from "@/lib/locales";
import { source } from "@/lib/source";

type DocsProps = { locale: Locale; children: ReactNode };

/**
 * Renders the frame of the documentation in one language.
 *
 * - provides the interface texts
 * - shows the logo, the language switcher and the list of pages around the content
 */
export function Docs({ locale, children }: DocsProps) {
  return (
    <RootProvider
      i18n={i18nProvider(translations, locale)}
      theme={{ enabled: false }}
      search={{ enabled: false }}
    >
      <DocsLayout
        tree={source.getPageTree(locale)}
        nav={{ title: <Logo />, url: LOCALES[locale].path }}
        themeSwitch={{ enabled: false }}
      >
        {children}
      </DocsLayout>
    </RootProvider>
  );
}
