/**
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toLocaleDateString
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toLocaleTimeString
 */
import { createStore, useStore } from "@/editor/store";
import { be } from "@/editor/texts/be";
import { ru } from "@/editor/texts/ru";
import type { Locale } from "@/lib/locales";

/** English text that has translations. */
export type Text = keyof typeof ru;

/** Translations of the texts. English texts are their own keys. */
const TRANSLATIONS: Partial<Record<Locale, Record<Text, string>>> = { be, ru };

/** Names of the months in the genitive case for the browsers that have no Belarusian dates. */
const BELARUSIAN_MONTHS = [
  "студзеня",
  "лютага",
  "сакавіка",
  "красавіка",
  "мая",
  "чэрвеня",
  "ліпеня",
  "жніўня",
  "верасня",
  "кастрычніка",
  "лістапада",
  "снежня",
];

/** Locales that define the format of the time. English uses the format of the system. */
const TIME_LOCALES: Partial<Record<Locale, string>> = { be: "ru", ru: "ru" };

/** Texts and dates of the interface in one language. */
export type Translator = {
  locale: Locale;
  /** Translates a text and puts the values in place of their names in braces. */
  t: (text: Text, values?: Record<string, string | number>) => string;
  /** Writes a day with the name of the month. */
  formatDay: (date: Date, hasYear: boolean) => string;
  /** Writes the hour and the minute. */
  formatTime: (date: Date) => string;
};

/** Writes a day in Belarusian. */
function formatBelarusianDay(date: Date, hasYear: boolean) {
  const day = `${date.getDate()} ${BELARUSIAN_MONTHS[date.getMonth()]}`;
  return hasYear ? `${day} ${date.getFullYear()} г.` : day;
}

/** Creates the texts and dates of a language. */
export function createTranslator(locale: Locale): Translator {
  const translations = TRANSLATIONS[locale];
  return {
    locale,
    t: (text, values = {}) =>
      Object.entries(values).reduce(
        (result, [name, value]) => result.replace(`{${name}}`, String(value)),
        translations?.[text] ?? text,
      ),
    formatDay: (date, hasYear) =>
      locale === "be"
        ? formatBelarusianDay(date, hasYear)
        : date.toLocaleDateString(locale === "en" ? "en-GB" : locale, {
            day: "numeric",
            month: "long",
            year: hasYear ? "numeric" : undefined,
          }),
    formatTime: (date) =>
      date.toLocaleTimeString(TIME_LOCALES[locale], {
        hour: "2-digit",
        minute: "2-digit",
      }),
  };
}

/** Translator of the current language. */
const translatorStore = createStore(createTranslator("en"));

/** Changes the language of the interface. */
export function setLocale(locale: Locale) {
  translatorStore.set(createTranslator(locale));
}

/** Returns the translator for the code outside the components. */
export const getTranslator = translatorStore.get;

/** Returns the translator and updates the component when the language changes. */
export function useTranslator() {
  return useStore(translatorStore);
}
