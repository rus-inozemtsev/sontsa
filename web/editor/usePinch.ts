/**
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Touch_events
 */
import { type RefObject, useEffect, useEffectEvent, useRef } from "react";
import type { Point } from "@/editor/shapes";
import { type Pinch, pinchView, type View } from "@/editor/view";

type PinchOptions = {
  canvasRef: RefObject<HTMLElement | null>;
  view: View;
  setView: (view: View) => void;
  /** Converts window coordinates to canvas coordinates. */
  toCanvas: (touch: Touch) => Point;
};

/**
 * Moves and scales the scene with two fingers on a touch screen.
 *
 * - remembers the view and the fingers when the second finger touches the canvas
 * - changes the view while the fingers move
 * - starts again when a finger is added or lifted, and stops when fewer than two are left
 * - returns the function that tells whether two fingers move the scene
 */
export function usePinch({ canvasRef, view, setView, toCanvas }: PinchOptions) {
  const startRef = useRef<{ view: View; fingers: Pinch } | null>(null);

  /** Returns the positions of the first two fingers on the canvas, or null if there are fewer. */
  function getFingers({ touches }: TouchEvent): Pinch | null {
    const [first, second] = Array.from(touches).filter(({ target }) =>
      canvasRef.current!.contains(target as Node),
    );
    return second ? [toCanvas(first), toCanvas(second)] : null;
  }

  const handleChange = useEffectEvent((event: TouchEvent) => {
    const fingers = getFingers(event);
    startRef.current = fingers && { view, fingers };
  });

  const handleMove = useEffectEvent((event: TouchEvent) => {
    const start = startRef.current;
    const fingers = getFingers(event);
    if (start && fingers) {
      event.preventDefault();
      setView(pinchView(start.view, start.fingers, fingers));
    }
  });

  useEffect(() => {
    const canvas = canvasRef.current!;
    const onChange = (event: TouchEvent) => handleChange(event);
    const onMove = (event: TouchEvent) => handleMove(event);
    canvas.addEventListener("touchstart", onChange, { passive: true });
    canvas.addEventListener("touchmove", onMove, { passive: false });
    canvas.addEventListener("touchend", onChange);
    canvas.addEventListener("touchcancel", onChange);
    return () => {
      canvas.removeEventListener("touchstart", onChange);
      canvas.removeEventListener("touchmove", onMove);
      canvas.removeEventListener("touchend", onChange);
      canvas.removeEventListener("touchcancel", onChange);
    };
  }, [canvasRef]);

  return () => startRef.current !== null;
}
