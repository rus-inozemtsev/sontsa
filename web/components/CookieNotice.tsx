/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 */
import Link from "next/link";
import { CloseCookieNotice } from "@/components/CloseCookieNotice";
import type { Content } from "@/lib/content";
import { getPagePaths, legal } from "@/lib/source";

/**
 * Renders a message about cookies over the page.
 *
 * - shows the text with a link to the privacy policy and the close button
 * - stays hidden after the visitor closes it
 */
export function CookieNotice({ content }: { content: Content }) {
  const { locale, cookies } = content;
  return (
    <aside
      aria-label={cookies.title}
      className="fixed inset-x-4 bottom-4 z-30 flex flex-col items-start gap-3 rounded-lg border border-orange-200 bg-orange-50 p-4 text-base shadow-lg sm:left-auto sm:max-w-sm cookie-notice-closed:hidden"
    >
      <p className="leading-snug">
        {cookies.text}{" "}
        <Link
          href={getPagePaths(legal, ["privacy"])[locale] ?? "/legal/privacy"}
          className="border-b border-neutral-950/25 hover:border-neutral-950"
        >
          {cookies.more}
        </Link>
      </p>
      <CloseCookieNotice label={cookies.close} />
    </aside>
  );
}
