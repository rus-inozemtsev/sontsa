/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/theme-color
 */
import { watchAppearance } from "@/editor/appearance";
import { loadCanvasFont } from "@/editor/canvasFont";
import { setHost } from "@/editor/host";
import { flushSnapshots, loadSnapshots } from "@/editor/snapshots";
import { THEME_COLORS } from "@/editor/theme";
import { webHost } from "@/editor/web/host";
import { watchInstall } from "@/editor/web/install";

/** Applies the colors of the theme to the title bar of the browser or of the installed app. */
function applyThemeColor(isDark: boolean) {
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", isDark ? THEME_COLORS.dark : THEME_COLORS.light);
}

/** When the page is hidden — finishes its writing, when it is shown again — loads the changes of the other tabs. */
function watchVisibility() {
  document.addEventListener("visibilitychange", () => {
    const task =
      document.visibilityState === "visible"
        ? loadSnapshots()
        : flushSnapshots();
    task.catch((error) =>
      console.error("Failed to synchronize the pictures:", error),
    );
  });
}

/** Prepares the editor in the browser. */
export function startWeb() {
  setHost(webHost);
  watchAppearance((_, isDark) => applyThemeColor(isDark));
  watchInstall();
  watchVisibility();
  loadCanvasFont().catch((error) =>
    console.error("Failed to load the font of the canvas:", error),
  );
}
