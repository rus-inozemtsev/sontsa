/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap
 */
import type { MetadataRoute } from "next";
import { LANGUAGE_PATHS } from "@/lib/locales";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(
    Object.entries(LANGUAGE_PATHS).map(([locale, path]) => [
      locale,
      new URL(path, SITE_URL).href,
    ]),
  );
  return Object.values(languages).map((url) => ({
    url,
    alternates: { languages },
  }));
}
