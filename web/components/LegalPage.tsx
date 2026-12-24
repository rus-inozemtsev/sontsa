/**
 * @see https://www.fumadocs.dev/docs/headless/source-api
 * @see https://nextjs.org/docs/app/api-reference/functions/not-found
 */
import defaultMdxComponents from "fumadocs-ui/mdx";
import { notFound } from "next/navigation";
import type { ComponentProps } from "react";
import { LINK_CLASS } from "@/components/ButtonLink";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { PageFrame } from "@/components/PageFrame";
import type { Content } from "@/lib/content";
import { getPagePaths, legal } from "@/lib/source";

/** Components for the elements of the text. */
const TEXT_COMPONENTS = {
  ...defaultMdxComponents,
  a: (props: ComponentProps<"a">) => <a {...props} className={LINK_CLASS} />,
};

type LegalPageProps = { content: Content; slug: string[] };

/**
 * Renders a legal page in one language.
 *
 * - finds the page by its address and language
 * - if there is no such page — shows the "not found" page
 * - shows the title and the text
 */
export async function LegalPage({ content, slug }: LegalPageProps) {
  const { locale, languages } = content;
  const page = legal.getPage(slug, locale);
  if (!page) {
    notFound();
  }
  const { body: Text } = await page.data.load();
  return (
    <PageFrame
      content={content}
      languages={
        <LanguageSwitcher
          current={locale}
          label={languages}
          paths={getPagePaths(legal, slug)}
        />
      }
    >
      <main className="document w-full max-w-text flex-1 py-16 wrap-break-word">
        <h1>{page.data.title}</h1>
        <Text components={TEXT_COMPONENTS} />
      </main>
    </PageFrame>
  );
}
