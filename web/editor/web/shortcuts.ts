/**
 * @see https://support.apple.com/en-us/102646
 * @see https://support.microsoft.com/en-us/windows/keyboard-shortcuts-in-windows-dcc61a57-8ff0-cffe-9796-cb9706c75eec
 */
import { byPlatform, type ShortcutHint } from "@/editor/shortcuts";
import { canCapture } from "@/editor/web/pictures";

/** Label of the shortcut that captures the screen. */
export const CAPTURE_KEYS = "C";

/** Label of the shortcut that opens an image file. */
export const OPEN_KEYS = byPlatform("⌘O", "Ctrl+O");

/** Shortcuts that take a screenshot of an area with the tools of the system and copy it. */
export const SYSTEM_CAPTURE: ShortcutHint[] = /Windows|Macintosh/.test(
  navigator.userAgent,
)
  ? [
      {
        keys: byPlatform("⌃⇧⌘4", "Win+Shift+S"),
        action: "Copy an area of the screen",
      },
    ]
  : [];

/** Returns the shortcuts that add pictures in the browser. */
export function getPictureShortcuts(): ShortcutHint[] {
  const open = { keys: OPEN_KEYS, action: "Open an image" };
  return canCapture()
    ? [{ keys: CAPTURE_KEYS, action: "Capture the screen" }, open]
    : [open];
}
