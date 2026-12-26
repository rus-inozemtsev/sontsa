/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dataset
 * @see https://react.dev/reference/react/useSyncExternalStore
 */
import { useSyncExternalStore } from "react";
import {
  DARK_SCHEME,
  DEFAULT_THEME,
  type Theme,
  THEME_KEY,
  THEMES,
} from "@/editor/theme";

/** Receives the chosen theme and tells whether its colors are dark. */
type ThemeListener = (theme: Theme, isDark: boolean) => void;

/** Applies the theme outside the document. */
let applyOutside: ThemeListener = () => {};

/** Callbacks that run after the theme is changed. */
const listeners = new Set<() => void>();

/** Returns the stored theme, or the default one. */
function getTheme() {
  const stored = localStorage.getItem(THEME_KEY);
  return THEMES.find(({ theme }) => theme === stored)?.theme ?? DEFAULT_THEME;
}

/** Applies the colors of the theme to the document and passes the theme to the environment. */
export function applyTheme() {
  const theme = getTheme();
  const isDark =
    theme === "system" ? matchMedia(DARK_SCHEME).matches : theme === "dark";
  document.documentElement.dataset.theme = isDark ? "app-dark" : "app-light";
  applyOutside(theme, isDark);
}

/** Tells whether the colors of the document are dark. */
export function isDarkTheme() {
  return document.documentElement.dataset.theme === "app-dark";
}

/**
 * Changes the theme.
 *
 * - stores the theme
 * - applies it and updates the interface
 */
export function setTheme(theme: Theme) {
  localStorage.setItem(THEME_KEY, theme);
  applyTheme();
  for (const listener of listeners) {
    listener();
  }
}

/** Adds a callback and returns the function that removes it. */
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Returns the theme and updates the component when it changes. */
export function useTheme() {
  return useSyncExternalStore(subscribe, getTheme);
}

/**
 * Describes the state of the window in the data attributes of the document.
 *
 * - `data-theme` — follows the chosen theme and the color scheme of the system
 * - `data-window` — marks a window without the focus
 * - passes each theme to the callback
 */
export function watchAppearance(onThemeChange: ThemeListener) {
  const { dataset } = document.documentElement;

  applyOutside = onThemeChange;
  applyTheme();
  matchMedia(DARK_SCHEME).addEventListener("change", applyTheme);
  window.addEventListener("blur", () => {
    dataset.window = "inactive";
  });
  window.addEventListener("focus", () => {
    delete dataset.window;
  });
}
