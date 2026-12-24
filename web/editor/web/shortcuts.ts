/**
 * @see https://support.apple.com/en-us/102646
 * @see https://support.microsoft.com/en-us/windows/keyboard-shortcuts-in-windows-dcc61a57-8ff0-cffe-9796-cb9706c75eec
 */
import { byPlatform, type ShortcutHint } from "@/editor/shortcuts";
import { canCapture } from "@/editor/web/pictures";
import type { Translator } from "@/editor/translator";

/** Label of the shortcut that captures the screen. */
export const CAPTURE_KEYS = "C";

/** Label of the shortcut that opens an image file. */
export const OPEN_KEYS = byPlatform("⌘O", "Ctrl+O");

/** Returns the shortcuts that take a screenshot of an area with the tools of the system and copy it. */
export function getSystemCapture({ t }: Translator): ShortcutHint[] {
  return /Windows|Macintosh/.test(navigator.userAgent)
    ? [
        {
          keys: byPlatform("⌃⇧⌘4", "Win+Shift+S"),
          action: t("Copy an area of the screen"),
        },
      ]
    : [];
}

/** Returns the shortcuts that add pictures in the browser. */
export function getPictureShortcuts({ t }: Translator): ShortcutHint[] {
  const open = { keys: OPEN_KEYS, action: t("Open an image") };
  return canCapture()
    ? [{ keys: CAPTURE_KEYS, action: t("Capture the screen") }, open]
    : [open];
}
