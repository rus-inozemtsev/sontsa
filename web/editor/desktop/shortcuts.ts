import { IS_MAC } from "@/editor/platform";
import { byPlatform, type ShortcutHint } from "@/editor/shortcuts";

/** Action with a global shortcut: its id and its name. */
type GlobalAction = { id: string; action: string };

/** Actions that take screenshots. */
export const CAPTURE_ACTIONS: GlobalAction[] = IS_MAC
  ? [
      { id: "screen", action: "Capture the screen" },
      { id: "area", action: "Capture an area or a window" },
      { id: "scroll", action: "Capture a scrolling window" },
    ]
  : [];

/** All actions with global shortcuts. */
export const GLOBAL_ACTIONS: GlobalAction[] = [
  ...CAPTURE_ACTIONS,
  { id: "show", action: "Show the window" },
];

/** Names of the modifier keys on the current platform, in the order of the labels. */
const MODIFIER_LABELS: [string, string][] = [
  ["control", byPlatform("⌃", "Ctrl")],
  ["alt", byPlatform("⌥", "Alt")],
  ["shift", byPlatform("⇧", "Shift")],
  ["super", byPlatform("⌘", "Win")],
];

/**
 * Returns the label of a global shortcut.
 *
 * - names the modifier keys in the order of the platform
 * - removes the prefix from the code of a letter or of a digit
 */
export function getShortcutLabel(shortcut: string) {
  const parts = shortcut.split("+");
  const key = parts.pop()?.replace(/^(Key|Digit)/, "") ?? "";
  const modifiers = MODIFIER_LABELS.filter(([name]) => parts.includes(name));
  return [...modifiers.map(([, label]) => label), key].join(
    byPlatform("", "+"),
  );
}

/** Returns the global shortcuts of the actions. */
export function getGlobalHints(
  shortcuts: Record<string, string>,
  actions: GlobalAction[],
): ShortcutHint[] {
  return actions.flatMap(({ id, action }) => {
    const shortcut = shortcuts[id];
    return shortcut ? [{ keys: getShortcutLabel(shortcut), action }] : [];
  });
}

/** Label of the shortcut that shows and hides the chat. */
export const CHAT_TOGGLE_KEYS = byPlatform("⌥⌘B", "Ctrl+Alt+B");

/** Label of the shortcut that opens the chat and moves the focus to it. */
export const CHAT_KEYS = byPlatform("⌘J", "Ctrl+J");

/** Shortcuts inside the window that only the app has. */
export const WINDOW_SHORTCUTS: ShortcutHint[] = [
  { keys: CHAT_KEYS, action: "Go to the chat" },
  { keys: CHAT_TOGGLE_KEYS, action: "Show or hide the chat" },
  { keys: byPlatform("⌘U", "Ctrl+U"), action: "Install or find an update" },
  {
    keys: byPlatform("⌥⌘U", "Ctrl+Alt+U"),
    action: "Hide the update message",
  },
];
