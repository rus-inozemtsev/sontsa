/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 * @see https://www.fumadocs.dev/docs/headless/source-api
 */
import Link from "next/link";
import type { Content } from "@/lib/content";
import { LOCALES } from "@/lib/locales";
import { GITHUB_URL, NAME, YEARS } from "@/lib/site";
import { legal } from "@/lib/source";

/** Styles of a footer link. */
const LINK_CLASS =
  "border-b border-neutral-950/25 hover:border-neutral-950 hover:text-neutral-950";

/**
 * Renders the footer of the site in one language.
 *
 * - shows the name of the product with a link to the main page, its tagline and the years
 * - shows links to the legal pages and to the GitHub account
 */
export function Footer({ content }: { content: Content }) {
  const { locale, tagline } = content;
  return (
    <footer className="flex flex-col gap-4 text-base text-neutral-600 lg:flex-row lg:items-baseline lg:justify-between">
      <p>
        <Link href={LOCALES[locale].path} className={LINK_CLASS}>
          {NAME}
        </Link>
        , {tagline}, <span className="whitespace-nowrap">{YEARS}</span>
      </p>
      <nav className="flex flex-col items-start gap-3 sm:flex-row sm:gap-5">
        {legal.getPages(locale).map(({ url, data }) => (
          <Link key={url} href={url} className={LINK_CLASS}>
            {data.title}
          </Link>
        ))}
        <a href={GITHUB_URL} className={LINK_CLASS}>
          GitHub
        </a>
      </nav>
    </footer>
  );
}
