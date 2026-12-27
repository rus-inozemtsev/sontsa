/**
 * @see https://nextjs.org/docs/app/api-reference/components/font#local-fonts
 * @see https://fontsource.org/fonts/manrope/install
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration
 */
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { THEME_SCRIPT } from "@/editor/theme";
import "@fontsource-variable/manrope";
import "@/editor/editor.css";

/** Commissioner with vertical metrics that place the center of the capital letters in the center of the line. */
const commissioner = localFont({
  src: "../fonts/commissioner-interface.woff2",
  weight: "400 700",
  style: "oblique 0deg 12deg",
  display: "swap",
  variable: "--font-commissioner",
});

/**
 * Renders the HTML document of the editor.
 *
 * - applies the stored theme before the first paint
 * - shows the page
 */
export function EditorDocument({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="app-dark"
      data-product="sontsa"
      className={commissioner.variable}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
