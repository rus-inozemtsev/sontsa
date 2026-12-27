/**
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key
 */
import { useEffect, useEffectEvent } from "react";

/**
 * Watches the Shift key.
 *
 * - calls the listener with the new state when the key is pressed or released
 * - ignores the repeated events of a held key
 */
export function useShiftKey(onChange: (isPressed: boolean) => void) {
  const handleKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Shift" && !event.repeat) {
      onChange(event.type === "keydown");
    }
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleKey(event);
    window.addEventListener("keydown", listener);
    window.addEventListener("keyup", listener);
    return () => {
      window.removeEventListener("keydown", listener);
      window.removeEventListener("keyup", listener);
    };
  }, []);
}
