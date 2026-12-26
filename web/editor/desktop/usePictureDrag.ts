/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/mousedown_event
 * @see https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/buttons
 */
import { type MouseEvent, useRef } from "react";
import { type PointerPosition, isDragStarted } from "@/editor/dragThreshold";

/**
 * Calls a function when the user starts to drag an element.
 *
 * - remembers the position of a press with the left button
 * - follows the pointer over the element and at its edge until the button is released
 * - calls the function once after the pointer passes the threshold
 */
export function usePictureDrag(onDrag: () => void) {
  const pressRef = useRef<PointerPosition | null>(null);

  /** Starts the drag if the pointer has moved far enough. */
  function follow(event: MouseEvent) {
    if (event.buttons === 0) {
      pressRef.current = null;
    }
    if (pressRef.current && isDragStarted(pressRef.current, event)) {
      pressRef.current = null;
      onDrag();
    }
  }

  return {
    onMouseDown(event: MouseEvent) {
      if (event.button === 0) {
        pressRef.current = { clientX: event.clientX, clientY: event.clientY };
      }
    },
    onMouseMove: follow,
    onMouseLeave: follow,
  };
}
