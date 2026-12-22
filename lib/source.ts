/**
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-metadata
 * @see https://www.fumadocs.dev/docs/mdx/next
 * @see https://www.fumadocs.dev/docs/internationalization/next
 */
import { loader } from "fumadocs-core/source";
import { defineDocs } from "fumadocs-mdx/macro";
import type { Metadata, ResolvingMetadata } from "next";
import { i18n } from "@/lib/i18n";
import type { LanguagePaths, Locale } from "@/lib/locales";
import { getMetadata } from "@/lib/metadata";
import { NAME } from "@/lib/site";

const docs = defineDocs({ dir: "content/docs" });

const legalDocs = defineDocs({ dir: "content/legal" });

/** Pages of the documentation in each language. */
export const source = loader(docs.toFumadocsSource(), {
  baseUrl: "/docs",
  i18n,
});

/** Legal pages in each language. */
export const legal = loader(legalDocs.toFumadocsSource(), {
  baseUrl: "/legal",
  i18n,
});

type Source = typeof source | typeof legal;

/** Returns the addresses of a page in each language. */
export function getPagePaths(pages: Source, slug?: string[]): LanguagePaths {
  return Object.fromEntries(
    i18n.languages.flatMap((locale) => {
      const page = pages.getPage(slug, locale);
      return page ? [[locale, page.url]] : [];
    }),
  );
}

/** Returns the route parameters of all pages in one language. */
export function getPageParams(pages: Source, locale: Locale) {
  return pages.getPages(locale).map(({ slugs }) => ({ slug: slugs }));
}

/**
 * Builds the metadata of a page.
 *
 * - finds the page by its address and language
 * - if there is no such page — returns empty metadata
 * - adds the name of the product to the title
 * - takes the preview picture from the parent segment
 */
export async function getPageMetadata(
  pages: Source,
  locale: Locale,
  slug: string[] | undefined,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const page = pages.getPage(slug, locale);
  if (!page) {
    return {};
  }
  const { title, description = "" } = page.data;
  const metadata = getMetadata(
    { locale, title: `${title} — ${NAME}`, description },
    getPagePaths(pages, slug),
  );
  const images = (await parent).openGraph?.images;
  return {
    ...metadata,
    openGraph: { ...metadata.openGraph, images },
    twitter: { ...metadata.twitter, images },
  };
}
