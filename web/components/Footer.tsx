/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 * @see https://www.fumadocs.dev/docs/headless/source-api
 */
import Link from "next/link";
import type { Content } from "@/lib/content";
import { LOCALES } from "@/lib/locales";
import { getProductTitle } from "@/lib/metadata";
import { GITHUB_URL, START_YEAR } from "@/lib/site";
import { legal } from "@/lib/source";
import { getCurrentYear } from "@/lib/year";

/** Styles of a footer link. */
const LINK_CLASS =
  "border-b border-neutral-950/25 hover:border-neutral-950 hover:text-neutral-950";

/**
 * Renders the footer of the site in one language.
 *
 * - shows the title of the product with a link to the main page
 * - shows links to the legal pages and to the GitHub account
 * - shows the years of the product
 */
export async function Footer({ content }: { content: Content }) {
  const { locale } = content;
  return (
    <footer className="flex flex-col gap-4 text-base text-neutral-600 lg:flex-row lg:items-baseline lg:gap-5">
      <p>
        <Link href={LOCALES[locale].path} className={LINK_CLASS}>
          {await getProductTitle(content)}
        </Link>
      </p>
      <nav className="flex flex-col items-start gap-3 sm:flex-row sm:gap-5 lg:ml-auto">
        {legal.getPages(locale).map(({ url, data }) => (
          <Link key={url} href={url} className={LINK_CLASS}>
            {data.title}
          </Link>
        ))}
        <a href={GITHUB_URL} className={LINK_CLASS}>
          GitHub
        </a>
      </nav>
      <p>
        {START_YEAR}–{await getCurrentYear()}
      </p>
    </footer>
  );
}
