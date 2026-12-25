/**
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code
 */
import { useEffect, useEffectEvent, useState } from "react";
import { isCommandHeld } from "@/editor/platform";

/** Key of the stored state of the chat. */
const CLOSED_KEY = "chat-closed";

/** Tells whether the user has left the chat open. */
const isOpenByDefault = () => localStorage.getItem(CLOSED_KEY) === null;

/** Tells whether a pressed key shows or hides the chat. */
export function isChatToggleShortcut(
  event: Pick<
    KeyboardEvent,
    "code" | "metaKey" | "ctrlKey" | "altKey" | "shiftKey"
  >,
) {
  return (
    event.code === "KeyB" &&
    isCommandHeld(event) &&
    event.altKey &&
    !event.shiftKey
  );
}

/**
 * Controls whether the chat is shown next to the canvas.
 *
 * - remembers the choice of the user
 * - Command or Control with Alt+B — shows or hides the chat
 * - ignores the shortcut while there is no chat
 */
export function useChatVisibility() {
  const [isOpen, setIsOpen] = useState(isOpenByDefault);
  const [isAvailable, setIsAvailable] = useState(false);

  /** Shows or hides the chat and stores the choice. */
  function change(isNextOpen: boolean) {
    setIsOpen(isNextOpen);
    if (isNextOpen) {
      localStorage.removeItem(CLOSED_KEY);
    } else {
      localStorage.setItem(CLOSED_KEY, "true");
    }
  }

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (!isAvailable || !isChatToggleShortcut(event)) {
      return;
    }
    event.preventDefault();
    if (!event.repeat) {
      change(!isOpen);
    }
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  return {
    isOpen,
    isAvailable,
    setIsAvailable,
    open: () => change(true),
    toggle: () => change(!isOpen),
  };
}
