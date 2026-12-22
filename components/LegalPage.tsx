/**
 * @see https://www.fumadocs.dev/docs/headless/source-api
 * @see https://nextjs.org/docs/app/api-reference/functions/not-found
 * @see https://github.com/tailwindlabs/tailwindcss-typography
 */
import defaultMdxComponents from "fumadocs-ui/mdx";
import { notFound } from "next/navigation";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { PageFrame } from "@/components/PageFrame";
import type { Content } from "@/lib/content";
import { getPagePaths, legal } from "@/lib/source";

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
      <main className="prose w-full max-w-3xl flex-1 self-center py-6 text-lg prose-headings:font-heading">
        <h1>{page.data.title}</h1>
        <Text components={defaultMdxComponents} />
      </main>
    </PageFrame>
  );
}
