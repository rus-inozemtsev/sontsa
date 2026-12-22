/**
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-metadata
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-viewport
 */
import type { Metadata, Viewport } from "next";
import type { Content } from "@/lib/content";
import { DEFAULT_LOCALE, LANGUAGE_PATHS, LOCALES } from "@/lib/locales";
import { NAME, SITE_URL } from "@/lib/site";

export const viewport: Viewport = { themeColor: "#fff7ed" };

/**
 * Builds the metadata of the page in one language.
 *
 * - sets the title and the description
 * - links the page to its versions in other languages
 * - sets the data for link previews
 */
export function getMetadata({ locale, title, description }: Content): Metadata {
  const { path, openGraph } = LOCALES[locale];
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    applicationName: NAME,
    alternates: {
      canonical: path,
      languages: {
        ...LANGUAGE_PATHS,
        "x-default": LOCALES[DEFAULT_LOCALE].path,
      },
    },
    openGraph: {
      type: "website",
      url: path,
      siteName: NAME,
      locale: openGraph,
      title,
      description,
    },
    twitter: { card: "summary_large_image", title, description },
  };
}
