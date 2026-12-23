/**
 * @see https://www.fumadocs.dev/docs/internationalization/next
 */
import { defineI18n } from "fumadocs-core/i18n";
import { uiTranslations } from "fumadocs-ui/i18n";
import { DEFAULT_LOCALE, LOCALES, type Locale } from "@/lib/locales";

/** Languages of the documentation. */
export const i18n = defineI18n({
  defaultLanguage: DEFAULT_LOCALE,
  languages: Object.keys(LOCALES) as Locale[],
  hideLocale: "default-locale",
});

/** Texts of the documentation interface in each language. */
export const translations = i18n
  .translations()
  .extend(uiTranslations())
  .add({
    be: {
      displayName: "Беларуская",
      "Choose a language(language switcher)": "Выберыце мову",
      "Language(language switcher)": "Мова",
      "On this page(table of contents)": "На гэтай старонцы",
      "No Headings(table of contents)": "Няма загалоўкаў",
      "Next Page(pagination)": "Наступная старонка",
      "Previous Page(pagination)": "Папярэдняя старонка",
      "Skip to Content(skip link)": "Перайсці да зместу",
      "Open Sidebar(aria-label)": "Адкрыць бакавую панэль",
      "Close Sidebar(aria-label)": "Закрыць бакавую панэль",
      "Open Sidebar(sidebar)(aria-label)": "Адкрыць бакавую панэль",
      "Close Sidebar(sidebar)(aria-label)": "Закрыць бакавую панэль",
      "Collapse Sidebar(sidebar)(aria-label)": "Згарнуць бакавую панэль",
      "Copy Anchor Link(heading anchor)(aria-label)": "Скапіяваць спасылку",
      "Copied Anchor Link(heading anchor)(aria-label)": "Спасылка скапіявана",
    },
    en: { displayName: "English" },
    ru: {
      displayName: "Русский",
      "Choose a language(language switcher)": "Выберите язык",
      "Language(language switcher)": "Язык",
      "On this page(table of contents)": "На этой странице",
      "No Headings(table of contents)": "Нет заголовков",
      "Next Page(pagination)": "Следующая страница",
      "Previous Page(pagination)": "Предыдущая страница",
      "Skip to Content(skip link)": "Перейти к содержанию",
      "Open Sidebar(aria-label)": "Открыть боковую панель",
      "Close Sidebar(aria-label)": "Закрыть боковую панель",
      "Open Sidebar(sidebar)(aria-label)": "Открыть боковую панель",
      "Close Sidebar(sidebar)(aria-label)": "Закрыть боковую панель",
      "Collapse Sidebar(sidebar)(aria-label)": "Свернуть боковую панель",
      "Copy Anchor Link(heading anchor)(aria-label)": "Скопировать ссылку",
      "Copied Anchor Link(heading anchor)(aria-label)": "Ссылка скопирована",
    },
  });
