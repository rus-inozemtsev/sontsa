/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap
 */
import type { MetadataRoute } from "next";
import { DEFAULT_LOCALE, LANGUAGE_PATHS } from "@/lib/locales";
import { SITE_URL } from "@/lib/site";
import { getPagePaths, legal, source } from "@/lib/source";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    LANGUAGE_PATHS,
    ...[source, legal].flatMap((pages) =>
      pages
        .getPages(DEFAULT_LOCALE)
        .map(({ slugs }) => getPagePaths(pages, slugs)),
    ),
  ];
  return pages.flatMap((paths) => {
    const languages = Object.fromEntries(
      Object.entries(paths).map(([locale, path]) => [
        locale,
        new URL(path, SITE_URL).href,
      ]),
    );
    return Object.values(languages).map((url) => ({
      url,
      alternates: { languages },
    }));
  });
}
