/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/History/pushState
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/popstate_event
 */
import { useEffect, useState } from "react";

/**
 * Controls a screen over the editor that the back gesture closes.
 *
 * - opening — adds an entry to the history of the browser
 * - closing — returns to the previous entry
 * - return in the browser — closes the screen
 */
export function useScreen() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const close = () => setIsOpen(false);
    window.addEventListener("popstate", close);
    return () => window.removeEventListener("popstate", close);
  }, []);

  /** Opens the screen. */
  function open() {
    window.history.pushState(null, "");
    setIsOpen(true);
  }

  /** Closes the screen if it is open. */
  function close() {
    if (isOpen) {
      setIsOpen(false);
      window.history.back();
    }
  }

  return { isOpen, open, close };
}
