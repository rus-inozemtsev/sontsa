import type { Locale } from "@/lib/locales";

/** Name of the product. */
export const NAME = "sontsa";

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

/** Public address of the site. */
export const SITE_URL = process.env.SITE_URL ?? "http://localhost:3000";

/** Public address of the API. */
export const API_URL = process.env.API_URL ?? "https://sontsa-api.plotno.by";
