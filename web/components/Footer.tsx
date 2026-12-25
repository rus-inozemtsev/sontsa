/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 * @see https://www.fumadocs.dev/docs/headless/source-api
 */
import Link from "next/link";
import { LINK_CLASS } from "@/components/ButtonLink";
import { DownloadLink } from "@/components/DownloadLink";
import type { Content } from "@/lib/content";
import { LOCALES } from "@/lib/locales";
import { DOCS_URLS, GITHUB_URL, START_YEAR } from "@/lib/site";
import { legal } from "@/lib/source";
import { getCurrentYear } from "@/lib/year";

/**
 * Renders the footer of the site in one language.
 *
 * - shows the name of the product with a link to the main page
 * - shows links to the documentation, to the desktop app, to the legal pages and to the GitHub account
 * - shows the years of the product
 */
export async function Footer({ content }: { content: Content }) {
  const { locale } = content;
  return (
    <footer className="flex flex-col gap-6 text-base text-muted lg:flex-row lg:items-baseline lg:gap-4 lg:text-sm lg:whitespace-nowrap">
      <p>
        <Link href={LOCALES[locale].path} className={LINK_CLASS}>
          {content.footerTitle}
        </Link>
      </p>
      <nav className="flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:gap-x-4 lg:flex-nowrap lg:ml-auto">
        <a href={DOCS_URLS[locale]} className={LINK_CLASS}>
          {content.docs}
        </a>
        <DownloadLink
          label={content.download}
          className={`phone:hidden ${LINK_CLASS}`}
        />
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
