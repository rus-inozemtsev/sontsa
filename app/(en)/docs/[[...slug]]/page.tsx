/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-static-params
 */
import type { ResolvingMetadata } from "next";
import { DocsArticle } from "@/components/DocsArticle";
import { en } from "@/content/en";
import { getPageMetadata, getPageParams, source } from "@/lib/source";

type PageProps = { params: Promise<{ slug?: string[] }> };

export function generateStaticParams() {
  return getPageParams(source, en.locale);
}

export async function generateMetadata(
  { params }: PageProps,
  parent: ResolvingMetadata,
) {
  const { slug } = await params;
  return getPageMetadata(source, en.locale, slug, parent);
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  return <DocsArticle locale={en.locale} slug={slug} />;
}
