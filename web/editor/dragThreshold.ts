/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/clientX
 */

/** Distance that the pointer passes before a press becomes a drag, in pixels. */
const DRAG_THRESHOLD = 5;

/** Position of the pointer in the window. */
export type PointerPosition = { clientX: number; clientY: number };

/** Tells whether the pointer has moved far enough from the press to start a drag. */
export function isDragStarted(
  press: PointerPosition,
  pointer: PointerPosition,
) {
  const distance = Math.hypot(
    pointer.clientX - press.clientX,
    pointer.clientY - press.clientY,
  );
  return distance >= DRAG_THRESHOLD;
}
