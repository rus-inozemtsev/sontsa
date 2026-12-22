/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-static-params
 */
import type { ResolvingMetadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { be } from "@/content/be";
import { getPageMetadata, getPageParams, legal } from "@/lib/source";

type PageProps = { params: Promise<{ slug: string[] }> };

export function generateStaticParams() {
  return getPageParams(legal, be.locale);
}

export async function generateMetadata(
  { params }: PageProps,
  parent: ResolvingMetadata,
) {
  const { slug } = await params;
  return getPageMetadata(legal, be.locale, slug, parent);
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  return <LegalPage content={be} slug={slug} />;
}
