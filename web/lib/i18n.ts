/**
 * @see https://www.fumadocs.dev/docs/internationalization/next
 */
import { defineI18n } from "fumadocs-core/i18n";
import { DEFAULT_LOCALE, LOCALES, type Locale } from "@/lib/locales";

/** Languages of the legal pages. */
export const i18n = defineI18n({
  defaultLanguage: DEFAULT_LOCALE,
  languages: Object.keys(LOCALES) as Locale[],
  hideLocale: "default-locale",
});
