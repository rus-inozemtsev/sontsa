/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-static-params
 */
import type { ResolvingMetadata } from "next";
import { DocsArticle } from "@/components/DocsArticle";
import { be } from "@/content/be";
import { getPageMetadata, getPageParams, source } from "@/lib/source";

type PageProps = { params: Promise<{ slug?: string[] }> };

export function generateStaticParams() {
  return getPageParams(source, be.locale);
}

export async function generateMetadata(
  { params }: PageProps,
  parent: ResolvingMetadata,
) {
  const { slug } = await params;
  return getPageMetadata(source, be.locale, slug, parent);
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  return <DocsArticle locale={be.locale} slug={slug} />;
}
