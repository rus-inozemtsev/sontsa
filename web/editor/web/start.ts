/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/theme-color
 */
import { watchAppearance } from "@/editor/appearance";
import { loadCanvasFont } from "@/editor/canvasFont";
import { setHost } from "@/editor/host";
import { flushSnapshots } from "@/editor/snapshots";
import { THEME_COLORS } from "@/editor/theme";
import { webHost } from "@/editor/web/host";
import { watchInstall } from "@/editor/web/install";
import { startLanguage } from "@/editor/web/language";

/** Applies the colors of the theme to the title bar of the browser or of the installed app. */
function applyThemeColor(isDark: boolean) {
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", isDark ? THEME_COLORS.dark : THEME_COLORS.light);
}

/** Finishes the writing when the page is hidden. */
function watchVisibility() {
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      flushSnapshots().catch((error) =>
        console.error("Failed to save the pictures:", error),
      );
    }
  });
}

/** Prepares the editor in the browser. */
export function startWeb() {
  setHost(webHost);
  startLanguage();
  watchAppearance((_, isDark) => applyThemeColor(isDark));
  watchInstall();
  watchVisibility();
  loadCanvasFont().catch((error) =>
    console.error("Failed to load the font of the canvas:", error),
  );
}
