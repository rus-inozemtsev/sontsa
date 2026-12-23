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
import { getCurrentYear } from "@/lib/year";

type PageTexts = Pick<Content, "locale" | "description"> & { title: string };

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

/** Returns the name of the product with its tagline and the current year. */
export async function getProductTitle({ tagline }: Content) {
  return `${NAME}, ${tagline} ${await getCurrentYear()}`;
}

/** Builds the metadata of the main page in one language. */
export async function getHomeMetadata(content: Content) {
  return getMetadata({ ...content, title: await getProductTitle(content) });
}
