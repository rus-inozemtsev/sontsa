/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-static-params
 */
import type { ResolvingMetadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { en } from "@/content/en";
import { getPageMetadata, getPageParams, legal } from "@/lib/source";

type PageProps = { params: Promise<{ slug: string[] }> };

export function generateStaticParams() {
  return getPageParams(legal, en.locale);
}

export async function generateMetadata(
  { params }: PageProps,
  parent: ResolvingMetadata,
) {
  const { slug } = await params;
  return getPageMetadata(legal, en.locale, slug, parent);
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  return <LegalPage content={en} slug={slug} />;
}
