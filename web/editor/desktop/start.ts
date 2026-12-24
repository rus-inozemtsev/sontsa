/**
 * @see https://v2.tauri.app/reference/javascript/api/namespacewindow/#settheme
 */
import { getCurrentWindow } from "@tauri-apps/api/window";
import { watchAppearance } from "@/editor/appearance";
import { loadCanvasFont } from "@/editor/canvasFont";
import { loadAccount } from "@/editor/desktop/account";
import { desktopHost } from "@/editor/desktop/host";
import { loadSettings } from "@/editor/desktop/settings";
import { watchUpdates } from "@/editor/desktop/updates";
import { setHost } from "@/editor/host";
import type { Theme } from "@/editor/theme";

/** Theme that the native parts of the window have. */
let windowTheme: Theme | null = null;

/** Applies a new theme to the native parts of the window. */
function applyWindowTheme(theme: Theme) {
  if (theme === windowTheme) {
    return;
  }
  windowTheme = theme;
  getCurrentWindow()
    .setTheme(theme === "system" ? null : theme)
    .catch((error) =>
      console.error("Failed to apply the theme to the window:", error),
    );
}

/** Prepares the editor inside the desktop app. */
export function startDesktop() {
  setHost(desktopHost);
  watchAppearance(applyWindowTheme);
  watchUpdates();
  loadSettings().catch((error) =>
    console.error("Failed to load the settings:", error),
  );
  loadAccount().catch((error) =>
    console.error("Failed to load the account:", error),
  );
  loadCanvasFont().catch((error) =>
    console.error("Failed to load the font of the canvas:", error),
  );
}
