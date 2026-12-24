/**
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Selection
 */
import { type RefObject, useEffect, useEffectEvent, useState } from "react";
import { isCommandHeld } from "@/editor/platform";
import type { Shape } from "@/editor/shapes";
import type { ShapeStore } from "@/editor/useShapes";

/**
 * Selects the whole scene and copies it with the keyboard.
 *
 * - text input or crop in progress, or selected text on the page — does nothing
 * - Command or Control with A — selects the scene instead of the shape
 * - Command or Control with C — presses the copy button if the scene is selected
 * - any change of the shapes ends the selection
 */
export function useSceneSelection(
  { shapes, setSelectedId }: ShapeStore,
  isEditing: boolean,
  copyButtonRef: RefObject<HTMLButtonElement | null>,
) {
  /** Shapes at the moment when the whole scene was selected. */
  const [selectedShapes, setSelectedShapes] = useState<Shape[] | null>(null);
  const isSceneSelected = selectedShapes === shapes && !isEditing;

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (
      !isCommandHeld(event) ||
      event.altKey ||
      event.shiftKey ||
      isEditing ||
      getSelection()?.type === "Range"
    ) {
      return;
    }
    if (event.code === "KeyA") {
      event.preventDefault();
      setSelectedId(null);
      setSelectedShapes(shapes.length > 0 ? shapes : null);
    }
    if (event.code === "KeyC" && isSceneSelected) {
      event.preventDefault();
      copyButtonRef.current?.click();
    }
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => handleKeyDown(event);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return { isSceneSelected, deselectScene: () => setSelectedShapes(null) };
}
