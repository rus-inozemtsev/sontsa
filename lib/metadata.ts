/**
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-metadata
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-viewport
 */
import type { Metadata, Viewport } from "next";
import type { Content } from "@/lib/content";
import {
  DEFAULT_LOCALE,
  LANGUAGE_PATHS,
  type LanguagePaths,
  LOCALES,
} from "@/lib/locales";
import { NAME, SITE_URL } from "@/lib/site";

type PageTexts = Pick<Content, "locale" | "title" | "description">;

export const viewport: Viewport = { themeColor: "#fff7ed" };

/**
 * Builds the metadata of the page in one language.
 *
 * - sets the title and the description
 * - links the page to its versions in other languages
 * - sets the data for link previews
 */
export function getMetadata(
  { locale, title, description }: PageTexts,
  paths: LanguagePaths = LANGUAGE_PATHS,
): Metadata {
  const path = paths[locale];
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    applicationName: NAME,
    alternates: {
      canonical: path,
      languages: {
        ...paths,
        "x-default": paths[DEFAULT_LOCALE],
      },
    },
    openGraph: {
      type: "website",
      url: path,
      siteName: NAME,
      locale: LOCALES[locale].openGraph,
      title,
      description,
    },
    twitter: { card: "summary_large_image", title, description },
  };
}
