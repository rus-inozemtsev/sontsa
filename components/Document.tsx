/**
 * @see https://nextjs.org/docs/app/api-reference/components/font
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration
 */
import { Kurale, Manrope } from "next/font/google";
import type { ReactNode } from "react";
import { CookieNotice } from "@/components/CookieNotice";
import type { Content } from "@/lib/content";
import { VISITOR_SCRIPT } from "@/lib/visitor";
import "@/app/globals.css";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  variable: "--font-manrope",
});

const kurale = Kurale({
  weight: "400",
  subsets: ["latin", "cyrillic"],
  variable: "--font-kurale",
});

type DocumentProps = { content: Content; children: ReactNode };

/**
 * Renders the HTML document in one language.
 *
 * - runs the script that describes the visitor before the first paint
 * - shows the page and the message about cookies
 */
export function Document({ content, children }: DocumentProps) {
  return (
    <html
      lang={content.locale}
      className={`${manrope.variable} ${kurale.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: VISITOR_SCRIPT }} />
      </head>
      <body className="bg-orange-50 font-sans text-lg text-neutral-950 antialiased">
        {children}
        <CookieNotice content={content} />
      </body>
    </html>
  );
}
