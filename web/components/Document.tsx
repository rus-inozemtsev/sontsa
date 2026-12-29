/**
 * @see https://nextjs.org/docs/app/api-reference/components/font#local-fonts
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration
 */
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Analytics } from "@/components/Analytics";
import { CookieNotice } from "@/components/CookieNotice";
import type { Content } from "@/lib/content";
import { VISITOR_SCRIPT } from "@/lib/visitor";
import "@/app/globals.css";

const commissioner = localFont({
  src: "../fonts/commissioner.woff2",
  weight: "400 700",
  style: "oblique 0deg 12deg",
  display: "swap",
  variable: "--font-commissioner",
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
      data-product="sontsa"
      className={commissioner.variable}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: VISITOR_SCRIPT }} />
      </head>
      <body className="bg-background font-sans text-lg text-foreground antialiased">
        {children}
        <CookieNotice content={content} />
        <Analytics />
      </body>
    </html>
  );
}
