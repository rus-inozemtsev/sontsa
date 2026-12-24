/**
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-color-scheme
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration
 */

/** Color themes of the window. */
export const THEMES = [
  { theme: "dark", label: "Dark" },
  { theme: "light", label: "Light" },
  { theme: "system", label: "System" },
] as const;

/** Color theme of the window. */
export type Theme = (typeof THEMES)[number]["theme"];

/** Theme that is used until the user chooses another one. */
export const DEFAULT_THEME: Theme = "dark";

/** Key of the stored theme. */
export const THEME_KEY = "theme";

/** Media query of the dark color scheme of the system. */
export const DARK_SCHEME = "(prefers-color-scheme: dark)";

/** Inline script that applies the stored theme before the first paint. */
export const THEME_SCRIPT = `(() => {
  try {
    const theme = localStorage.getItem("${THEME_KEY}");
    if (theme === "light" || (theme === "system" && !matchMedia("${DARK_SCHEME}").matches)) {
      document.documentElement.dataset.theme = "app-light";
    }
  } catch {}
})()`;

/** Colors of the browser interface around the page in each theme. They match the background of the styles. */
export const THEME_COLORS = { dark: "#0a0a0a", light: "#fff7ed" };
