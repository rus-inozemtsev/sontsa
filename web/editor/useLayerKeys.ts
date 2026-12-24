/**
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code
 */
import { useEffect, useEffectEvent } from "react";
import { isCommandHeld } from "@/editor/platform";
import { moveLayer } from "@/editor/shapes";
import type { ShapeStore } from "@/editor/useShapes";

/** Directions in which the bracket keys move a shape between the layers. */
const LAYER_DIRECTIONS: Record<string, number> = {
  BracketLeft: -1,
  BracketRight: 1,
};

/**
 * Changes the shape with an id with the keyboard. Without an id does nothing.
 *
 * - Delete or Backspace — removes the shape
 * - Command or Control with a bracket — moves the shape by one layer
 * - the same with Alt — moves the shape to the top or to the bottom
 */
export function useLayerKeys(
  id: number | undefined,
  { setShapes, removeShape }: ShapeStore,
) {
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (id === undefined) {
      return;
    }
    if (event.key === "Backspace" || event.key === "Delete") {
      removeShape(id);
      return;
    }
    const direction = LAYER_DIRECTIONS[event.code];
    if (direction && isCommandHeld(event) && !event.shiftKey) {
      event.preventDefault();
      const offset = event.altKey ? direction * Infinity : direction;
      setShapes((current) => moveLayer(current, id, offset));
    }
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => handleKeyDown(event);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
