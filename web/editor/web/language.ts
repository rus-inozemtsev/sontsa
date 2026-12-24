/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Document/cookie
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Navigator/languages
 * @see https://developer.mozilla.org/en-US/docs/Web/API/History/replaceState
 */
import { setLocale } from "@/editor/translator";
import { LOCALES, type Locale } from "@/lib/locales";

/** Name of the cookie with the language of all products. */
const COOKIE = "language";

/** Lifetime of the cookie in seconds. */
const COOKIE_LIFETIME = 365 * 24 * 60 * 60;

/** Name of the address parameter with the language of the page that opened the editor. */
const PARAMETER = "lang";

/** Languages of the editor in the order of their buttons. */
export const LANGUAGES = Object.keys(LOCALES) as Locale[];

/** Finds the first value that is a language of the editor. */
const findLocale = (values: string[]) =>
  values.find((value): value is Locale =>
    (LANGUAGES as string[]).includes(value),
  );

/** Reads the language from the cookie. */
function readCookie() {
  const values = document.cookie
    .split("; ")
    .filter((cookie) => cookie.startsWith(`${COOKIE}=`))
    .map((cookie) => cookie.slice(COOKIE.length + 1));
  return findLocale(values);
}

/** Saves the language in the cookie that the neighboring sites of the parent domain share. */
function writeCookie(locale: Locale) {
  const { hostname, protocol } = window.location;
  const parent = hostname.split(".").slice(1).join(".");
  document.cookie = [
    `${COOKIE}=${locale}`,
    `Max-Age=${COOKIE_LIFETIME}`,
    "Path=/",
    "SameSite=Lax",
    ...(parent.includes(".") ? [`Domain=${parent}`] : []),
    ...(protocol === "https:" ? ["Secure"] : []),
  ].join("; ");
}

/** Reads the language from the address and removes it from there. */
function takeParameter() {
  const url = new URL(window.location.href);
  const value = url.searchParams.get(PARAMETER);
  if (value === null) {
    return undefined;
  }
  url.searchParams.delete(PARAMETER);
  window.history.replaceState(window.history.state, "", url);
  return findLocale([value]);
}

/** Applies the language to the interface and to the document. */
function applyLanguage(locale: Locale) {
  document.documentElement.lang = locale;
  setLocale(locale);
}

/** Changes the language and saves the choice. */
export function chooseLanguage(locale: Locale) {
  writeCookie(locale);
  applyLanguage(locale);
}

/**
 * Applies the language at the start.
 *
 * - takes the saved language and extends the lifetime of its cookie
 * - otherwise takes the language of the page that opened the editor and saves it
 * - otherwise takes the first known language of the browser
 * - otherwise takes English
 */
export function startLanguage() {
  const saved = readCookie();
  const opened = takeParameter();
  const chosen = saved ?? opened;
  if (chosen) {
    chooseLanguage(chosen);
    return;
  }
  const preferred = navigator.languages.map((language) =>
    language.split("-")[0].toLowerCase(),
  );
  applyLanguage(findLocale(preferred) ?? "en");
}
