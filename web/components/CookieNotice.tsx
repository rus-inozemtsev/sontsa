/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 */
import Link from "next/link";
import { CloseCookieNotice } from "@/components/CloseCookieNotice";
import type { Content } from "@/lib/content";
import { getPagePaths, legal } from "@/lib/source";

/**
 * Renders a message about cookies.
 *
 * - on a narrow screen — stands at the end of the page
 * - on a wide screen — lies over the bottom right corner of the page
 * - shows the text with a link to the privacy policy and the close button
 * - stays hidden after the visitor closes it
 */
export function CookieNotice({ content }: { content: Content }) {
  const { locale, cookies } = content;
  return (
    <aside
      aria-label={cookies.title}
      className="mx-4 mb-4 flex flex-col items-start gap-3 rounded-panel border border-line bg-background p-4 text-base sm:fixed sm:right-4 sm:bottom-4 sm:z-30 sm:m-0 sm:max-w-sm sm:shadow-lg cookie-notice-closed:hidden"
    >
      <p className="leading-snug">
        {cookies.text}{" "}
        <Link
          href={getPagePaths(legal, ["privacy"])[locale] ?? "/legal/privacy"}
          className="border-b border-foreground/25 hover:border-foreground"
        >
          {cookies.more}
        </Link>
      </p>
      <CloseCookieNotice label={cookies.close} />
    </aside>
  );
}
