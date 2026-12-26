/**
 * @see https://v2.tauri.app/develop/calling-rust/
 * @see https://v2.tauri.app/develop/calling-frontend/#event-system
 */
import { useEffect, useEffectEvent, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { applyTheme, isDarkTheme } from "@/editor/appearance";
import { getShortcutLabel } from "@/editor/desktop/shortcuts";

/** Event with the state of the strip. */
const STRIP_EVENT = "scroll-strip";

/** State of the strip in the native part of the app. Each capture has its own number. */
type Strip = { capture: number; isTooFast: boolean; shortcut: string | null };

/** Runs a command of the capture and logs its failure. */
function run(command: string, options?: Record<string, unknown>) {
  invoke(command, options).catch((error) =>
    console.error("Failed to control the capture:", error),
  );
}

/**
 * Connects the strip of a capture with scrolling to the native part of the app.
 *
 * - applies the current theme and shows the window at the start of each capture
 * - calls the handler when the state of the strip changes
 * - returns the state of the strip, or null while no window is captured
 */
export function useScrollStrip(onChange: () => void) {
  const [strip, setStrip] = useState<Strip | null>(null);
  const capture = strip?.capture;

  const update = useEffectEvent((next: Strip) => {
    setStrip(next);
    onChange();
  });

  useEffect(() => {
    const subscription = listen<Strip>(STRIP_EVENT, ({ payload }) =>
      update(payload),
    );
    return () => {
      subscription.then((stop) => stop());
    };
  }, []);

  useEffect(() => {
    if (capture !== undefined) {
      applyTheme();
      run("show_scroll_strip", { isDark: isDarkTheme() });
    }
  }, [capture]);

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
