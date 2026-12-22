/**
 * @see https://www.fumadocs.dev/docs/manual-installation/next
 * @see https://www.fumadocs.dev/docs/ui/components/callout
 * @see https://www.fumadocs.dev/docs/ui/components/steps
 * @see https://nextjs.org/docs/app/api-reference/functions/not-found
 */
import { Callout } from "fumadocs-ui/components/callout";
import { Step, Steps } from "fumadocs-ui/components/steps";
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from "fumadocs-ui/layouts/docs/page";
import defaultMdxComponents from "fumadocs-ui/mdx";
import { notFound } from "next/navigation";
import type { Locale } from "@/lib/locales";
import { source } from "@/lib/source";

type DocsArticleProps = { locale: Locale; slug?: string[] };

/**
 * Renders one page of the documentation.
 *
 * - finds the page by its address and language
 * - if there is no such page — shows the "not found" page
 * - shows the title, the description and the text
 */
export async function DocsArticle({ locale, slug }: DocsArticleProps) {
  const page = source.getPage(slug, locale);
  if (!page) {
    notFound();
  }
  const { body: Text, toc } = await page.data.load();
  return (
    <DocsPage toc={toc}>
      <DocsTitle className="font-heading">{page.data.title}</DocsTitle>
      <DocsDescription className="text-xl">
        {page.data.description}
      </DocsDescription>
      <DocsBody className="text-lg prose-headings:font-heading prose-img:border">
        <Text
          components={{
            ...defaultMdxComponents,
            Callout: (props) => <Callout {...props} className="text-base" />,
            Step,
            Steps,
          }}
        />
      </DocsBody>
    </DocsPage>
  );
}
