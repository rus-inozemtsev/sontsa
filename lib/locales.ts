/** Languages of the site with their page addresses and Open Graph codes. */
export const LOCALES = {
  be: { path: "/", openGraph: "be_BY" },
  en: { path: "/en", openGraph: "en_US" },
  ru: { path: "/ru", openGraph: "ru_RU" },
} as const;

export type Locale = keyof typeof LOCALES;

/** Language of the main page. */
export const DEFAULT_LOCALE: Locale = "be";

/** Addresses of the page in each language. */
export const LANGUAGE_PATHS = Object.fromEntries(
  Object.entries(LOCALES).map(([locale, { path }]) => [locale, path]),
);
