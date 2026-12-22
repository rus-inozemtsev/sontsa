/**
 * @see https://nextjs.org/docs/app/api-reference/components/font
 */
import { Kurale, Manrope } from "next/font/google";
import type { ReactNode } from "react";
import type { Locale } from "@/lib/locales";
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

type DocumentProps = { locale: Locale; children: ReactNode };

/** Renders the HTML document in the given language. */
export function Document({ locale, children }: DocumentProps) {
  return (
    <html lang={locale} className={`${manrope.variable} ${kurale.variable}`}>
      <body className="bg-orange-50 font-sans text-lg text-neutral-950 antialiased">
        {children}
      </body>
    </html>
  );
}
