/** Languages of the site with their page addresses and Open Graph codes. */
export const LOCALES = {
  en: { path: "/", openGraph: "en_US" },
  be: { path: "/be", openGraph: "be_BY" },
  ru: { path: "/ru", openGraph: "ru_RU" },
} as const;

export type Locale = keyof typeof LOCALES;

/** Language of the main page. */
export const DEFAULT_LOCALE: Locale = "en";

/** Addresses of one page in each language. */
export type LanguagePaths = Partial<Record<Locale, string>>;

/** Addresses of the main page in each language. */
export const LANGUAGE_PATHS: LanguagePaths = Object.fromEntries(
  Object.entries(LOCALES).map(([locale, { path }]) => [locale, path]),
);
