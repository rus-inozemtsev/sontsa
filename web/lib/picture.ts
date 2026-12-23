/**
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-metadata
 */
import type { Metadata } from "next";
import type { Content } from "@/lib/content";
import { LANGUAGE_PATHS, type LanguagePaths } from "@/lib/locales";
import { getMetadata } from "@/lib/metadata";
import { apiUrl } from "@/lib/env";
import { NAME } from "@/lib/site";

/** Returns the path of a shared picture on the site. */
export function getPictureUrl(id: string) {
  return `/api/files/${id}`;
}

/** Tells whether a shared picture exists. */
export async function hasPicture(id: string) {
  const response = await fetch(apiUrl(getPictureUrl(id)), { method: "HEAD" });
  return response.ok;
}

/** Returns the addresses of the page with a shared picture in each language. */
export function getPicturePaths(id: string): LanguagePaths {
  return Object.fromEntries(
    Object.entries(LANGUAGE_PATHS).map(([locale, path]) => [
      locale,
      `${path.replace(/\/$/, "")}/view/${id}`,
    ]),
  );
}

/**
 * Builds the metadata of the page with a shared picture.
 *
 * - adds the name of the product to the title
 * - excludes the page from search engines
 * - sets the picture as the link preview
 */
export function getPictureMetadata(
  { locale, description, picture }: Content,
  id: string,
): Metadata {
  const metadata = getMetadata(
    { locale, title: `${picture.title} — ${NAME}`, description },
    getPicturePaths(id),
  );
  const images = getPictureUrl(id);
  return {
    ...metadata,
    robots: { index: false },
    openGraph: { ...metadata.openGraph, images },
    twitter: { ...metadata.twitter, images },
  };
}
