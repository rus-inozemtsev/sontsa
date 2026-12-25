/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/not-found
 */
import Link from "next/link";
import { BRAND_BUTTON_CLASS } from "@/components/ButtonLink";
import { PageFrame } from "@/components/PageFrame";
import type { Content } from "@/lib/content";
import { LOCALES } from "@/lib/locales";

/** Renders the page for an address that does not exist, with a link to the main page. */
export function NotFoundPage({ content }: { content: Content }) {
  const { locale, notFound } = content;
  return (
    <PageFrame content={content}>
      <main className="flex flex-1 flex-col items-start justify-center gap-8 py-16">
        <h1 className="text-2xl leading-tight font-semibold tracking-tight xs:text-3xl sm:text-4xl">
          {notFound.title}
        </h1>
        <Link href={LOCALES[locale].path} className={BRAND_BUTTON_CLASS}>
          {notFound.home}
        </Link>
      </main>
    </PageFrame>
  );
}
