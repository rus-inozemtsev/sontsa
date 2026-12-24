/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/not-found
 */
import Link from "next/link";
import { LINK_CLASS } from "@/components/ButtonLink";
import { Message } from "@/components/Message";
import { PageFrame } from "@/components/PageFrame";
import type { Content } from "@/lib/content";
import { LOCALES } from "@/lib/locales";

/** Renders the page for an address that does not exist, with a link to the main page. */
export function NotFoundPage({ content }: { content: Content }) {
  const { locale, notFound } = content;
  return (
    <PageFrame content={content}>
      <main className="flex flex-1">
        <Message title={notFound.title}>
          <Link href={LOCALES[locale].path} className={LINK_CLASS}>
            {notFound.home}
          </Link>
        </Message>
      </main>
    </PageFrame>
  );
}
