/**
 * @see https://v2.tauri.app/develop/calling-rust/
 * @see https://v2.tauri.app/develop/calling-frontend/#event-system
 */
import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { applyTheme } from "@/editor/appearance";
import { getShortcutLabel } from "@/editor/desktop/shortcuts";

/** Event with the state of the strip, or with null when the strip is removed. */
const STRIP_EVENT = "scroll-strip";

/** State of the strip in the native part of the app. */
type Strip = { isTooFast: boolean; shortcut: string | null };

/** Runs a command of the capture and logs its failure. */
function run(command: string, options?: Record<string, unknown>) {
  invoke(command, options).catch((error) =>
    console.error("Failed to control the capture:", error),
  );
}

/**
 * Connects the strip of a capture with scrolling to the native part of the app.
 *
 * - applies the current theme and shows the window when the strip appears
 * - returns the state of the strip, or null while no window is captured
 */
export function useScrollStrip() {
  const [strip, setStrip] = useState<Strip | null>(null);
  const isShown = strip !== null;

  useEffect(() => {
    const subscription = listen<Strip | null>(STRIP_EVENT, ({ payload }) =>
      setStrip(payload),
    );
    return () => {
      subscription.then((stop) => stop());
    };
  }, []);

  useEffect(() => {
    if (isShown) {
      applyTheme();
      const isDark = document.documentElement.dataset.theme === "app-dark";
      run("show_scroll_strip", { isDark });
    }
  }, [isShown]);

  return {
    strip: strip && {
      isTooFast: strip.isTooFast,
      doneKeys: strip.shortcut ? getShortcutLabel(strip.shortcut) : "",
    },
    close: () => setStrip(null),
    cancel: () => run("cancel_scroll_capture"),
    finish: () => run("finish_scroll_capture"),
  };
}
