import type { Locale } from "@/lib/locales";

/** Name of the product. */
export const NAME = "Sontsa";

/** Year when the product appeared. */
export const START_YEAR = 2025;

/** GitHub account with the source code of all products. */
export const GITHUB_URL = "https://github.com/rus-inozemtsev";

/** Addresses of the main page of the studio in each language. */
export const STUDIO_URLS: Record<Locale, string> = {
  en: "https://plotno.by",
  be: "https://plotno.by/be",
  ru: "https://plotno.by/ru",
};

/** Addresses of the documentation of the product in each language. */
export const DOCS_URLS: Record<Locale, string> = {
  en: `${STUDIO_URLS.en}/docs/sontsa`,
  be: `${STUDIO_URLS.be}/docs/sontsa`,
  ru: `${STUDIO_URLS.ru}/docs/sontsa`,
};

/** Address of the latest version of the extension for Chrome. */
export const EXTENSION_URL =
  "https://github.com/rus-inozemtsev/sontsa-extension/releases/latest/download/sontsa-extension-chrome.zip";

/** Public address of the site. */
export const SITE_URL = process.env.PUBLIC_URL ?? "http://localhost:3000";

/** Path of the editor for a computer. */
export const EDITOR_PATH = "/app";

/** Path of the editor for a phone. */
export const MOBILE_PATH = "/mobile";

/** Description of the editor. */
export const EDITOR_DESCRIPTION =
  "Mark up screenshots in the browser: add arrows, text and shapes, then copy the picture, save it as PNG or share a link.";
