/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-static-params
 */
import type { ResolvingMetadata } from "next";
import { DocsArticle } from "@/components/DocsArticle";
import { ru } from "@/content/ru";
import { getDocsMetadata, getDocsParams } from "@/lib/source";

type PageProps = { params: Promise<{ slug?: string[] }> };

export function generateStaticParams() {
  return getDocsParams(ru.locale);
}

export async function generateMetadata(
  { params }: PageProps,
  parent: ResolvingMetadata,
) {
  const { slug } = await params;
  return getDocsMetadata(ru.locale, slug, parent);
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  return <DocsArticle locale={ru.locale} slug={slug} />;
}
