/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code
 */
import { getHost } from "@/editor/host";
import { IS_MAC, isCommandHeld } from "@/editor/platform";
import type { Translator } from "@/editor/translator";

/** Keyboard shortcut on the current platform and the action that it performs. */
export type ShortcutHint = { keys: string; action: string };

/** Selects the label of a shortcut for the current platform. */
export const byPlatform = (mac: string, windows: string) =>
  IS_MAC ? mac : windows;

/** Returns the shortcut that pastes an image. */
export const getPasteShortcut = ({ t }: Translator): ShortcutHint => ({
  keys: byPlatform("⌘V", "Ctrl+V"),
  action: t("Paste an image"),
});

/** Label of the shortcut that saves the picture. */
export const SAVE_KEYS = byPlatform("⌃S", "Ctrl+S");

/** Label of the shortcut that copies the picture. */
export const COPY_KEYS = byPlatform("⌘A ⌘C", "Ctrl+A Ctrl+C");

/** Label of the shortcut that copies a link to the picture. */
export const SHARE_KEYS = byPlatform("⇧⌘L", "Ctrl+Shift+L");

/** Label of the shortcut that makes the panel with the pictures wide or compact. */
export const PICTURES_KEYS = byPlatform("⌘B", "Ctrl+B");

/** Label of the shortcut that opens the settings. */
export const SETTINGS_KEYS = byPlatform("⌘,", "Ctrl+,");

/** Label of the shortcut that opens the list of keys. */
export const HELP_KEYS = byPlatform("⌘/", "Ctrl+/");

/** Titled group of shortcuts. */
export type ShortcutGroup = { title: string; hints: ShortcutHint[] };

/** Returns the groups of the shortcuts inside the window together with the shortcuts of the environment. */
export const getShortcutGroups = (
  translator: Translator,
  { picture, window }: Record<"picture" | "window", ShortcutHint[]>,
): ShortcutGroup[] => {
  const { t } = translator;
  return [
    {
      title: t("Picture"),
      hints: [
        getPasteShortcut(translator),
        ...picture,
        { keys: SAVE_KEYS, action: t("Save as PNG") },
        { keys: COPY_KEYS, action: t("Copy the picture") },
        { keys: SHARE_KEYS, action: t("Copy a link") },
      ],
    },
    {
      title: t("Recent pictures"),
      hints: [
        { keys: PICTURES_KEYS, action: t("Wide or compact panel") },
        { keys: getHost().newKeys, action: t("New canvas") },
        {
          keys: byPlatform("⌘↑ ⌘↓", "Ctrl+↑ Ctrl+↓"),
          action: t("Open a newer or older one"),
        },
        { keys: "↑ ↓ Enter", action: t("Choose in the list") },
        { keys: "A", action: t("Add to the canvas from the list") },
        { keys: "P", action: t("Pin in the list") },
        { keys: "L", action: t("Copy the link in the list") },
        { keys: byPlatform("⌫", "Delete"), action: t("Delete in the list") },
      ],
    },
    {
      title: t("Tools"),
      hints: [
        { keys: byPlatform("⌃1–7", "Ctrl+1–7"), action: t("Choose a tool") },
        { keys: byPlatform("⌃8", "Ctrl+8"), action: t("Crop an image") },
        { keys: byPlatform("⌥1–8", "Alt+1–8"), action: t("Choose a color") },
        { keys: "Enter", action: t("Add a shape or edit a text") },
        { keys: "Esc Esc", action: t("Back to selection") },
      ],
    },
    {
      title: t("Objects"),
      hints: [
        { keys: "Tab", action: t("Next object") },
        { keys: "↑ ↓ ← →", action: t("Move") },
        {
          keys: byPlatform("⌥↑ ⌥↓ ⌥← ⌥→", "Alt+↑ Alt+↓ Alt+← Alt+→"),
          action: t("Resize"),
        },
        { keys: "Shift", action: t("Larger step with the arrows") },
        {
          keys: byPlatform("⌘] ⌘[", "Ctrl+] Ctrl+["),
          action: t("One layer up or down"),
        },
        { keys: byPlatform("⌫", "Delete"), action: t("Delete") },
        { keys: byPlatform("⌘Z", "Ctrl+Z"), action: t("Undo a change") },
        { keys: byPlatform("⇧⌘Z", "Ctrl+Shift+Z"), action: t("Redo a change") },
      ],
    },
    {
      title: t("Window"),
      hints: [
        {
          keys: byPlatform("⌘0", "Ctrl+0"),
          action: t("Show the whole picture"),
        },
        { keys: byPlatform("⌘1", "Ctrl+Shift+1"), action: t("Actual size") },
        { keys: byPlatform("⌘+ ⌘−", "Ctrl++ Ctrl+−"), action: t("Zoom") },
        ...window,
        { keys: SETTINGS_KEYS, action: t("Settings") },
        { keys: `? ${HELP_KEYS}`, action: t("This list") },
      ],
    },
  ];
};

/**
 * Tells whether a pressed key opens the list of keys.
 *
 * - Command or Control with the slash key — opens it everywhere
 * - question mark — opens it outside text fields
 */
export function isHelpShortcut(event: KeyboardEvent) {
  if (event.code === "Slash" && isCommandHeld(event) && !event.altKey) {
    return true;
  }
  return (
    event.key === "?" &&
    !event.metaKey &&
    !event.ctrlKey &&
    !(event.target instanceof HTMLTextAreaElement)
  );
}

/** Tells whether a pressed key opens the settings. */
export function isSettingsShortcut(event: KeyboardEvent) {
  return (
    event.code === "Comma" &&
    isCommandHeld(event) &&
    !event.shiftKey &&
    !event.altKey
  );
}
