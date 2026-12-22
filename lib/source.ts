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

/** Pages of the documentation in each language. */
export const source = loader(docs.toFumadocsSource(), {
  baseUrl: "/docs",
  i18n,
});

/** Returns the addresses of a documentation page in each language. */
export function getDocsPaths(slug?: string[]): LanguagePaths {
  return Object.fromEntries(
    i18n.languages.flatMap((locale) => {
      const page = source.getPage(slug, locale);
      return page ? [[locale, page.url]] : [];
    }),
  );
}

/** Returns the route parameters of all documentation pages in one language. */
export function getDocsParams(locale: Locale) {
  return source.getPages(locale).map(({ slugs }) => ({ slug: slugs }));
}

/**
 * Builds the metadata of a documentation page.
 *
 * - finds the page by its address and language
 * - if there is no such page — returns empty metadata
 * - adds the name of the product to the title
 * - takes the preview picture from the parent segment
 */
export async function getDocsMetadata(
  locale: Locale,
  slug: string[] | undefined,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const page = source.getPage(slug, locale);
  if (!page) {
    return {};
  }
  const { title, description = "" } = page.data;
  const metadata = getMetadata(
    { locale, title: `${title} — ${NAME}`, description },
    getDocsPaths(slug),
  );
  const images = (await parent).openGraph?.images;
  return {
    ...metadata,
    openGraph: { ...metadata.openGraph, images },
    twitter: { ...metadata.twitter, images },
  };
}
