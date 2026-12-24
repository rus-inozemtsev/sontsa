/**
 * @see https://react.dev/reference/react/useState
 */
import { useState } from "react";
import {
  FONT_SIZE,
  getBox,
  getCorners,
  getFontSize,
  measureText,
  type Point,
  type Shape,
} from "@/editor/shapes";
import type { TextDraft } from "@/editor/TextField";
import type { ShapeStore } from "@/editor/useShapes";

type TextToolOptions = {
  color: string;
  setColor: (color: string) => void;
  zoom: number;
};

/** Controls the text that is being typed on the canvas. */
export function useTextTool(
  {
    shapes,
    setSelectedId,
    createId,
    addShape,
    updateShape,
    removeShape,
  }: ShapeStore,
  { color, setColor, zoom }: TextToolOptions,
) {
  const [textDraft, setTextDraft] = useState<TextDraft | null>(null);

  /** Clears the selection and opens the text field. */
  function openTextField(draft: TextDraft) {
    setSelectedId(null);
    setTextDraft(draft);
  }

  /** Opens the text field with an existing text and activates its color. */
  function editText(shape: Shape & { type: "text" }) {
    const { x, y } = getBox(shape);
    setColor(shape.color);
    openTextField({
      id: shape.id,
      start: { x, y },
      fontSize: getFontSize(shape),
      text: shape.text,
    });
  }

  /** Opens an empty text field at a point of the scene. */
  function addText(start: Point) {
    openTextField({
      id: createId(),
      start,
      fontSize: FONT_SIZE / zoom,
      text: "",
    });
  }

  /**
   * Finishes the text input.
   *
   * - blank text — removes its shape
   * - existing shape — replaces it
   * - otherwise — adds a new shape
   * - closes the text field
   */
  function commitText({ id, start, fontSize }: TextDraft, text: string) {
    if (text.trim()) {
      const shape: Shape = {
        id,
        type: "text",
        text,
        color,
        ...getCorners({ ...start, ...measureText(text, fontSize) }),
      };
      if (shapes.some((item) => item.id === id)) {
        updateShape(shape);
        setSelectedId(id);
      } else {
        addShape(shape);
      }
    } else {
      removeShape(id);
    }
    setTextDraft(null);
  }

  return { textDraft, setTextDraft, editText, addText, commitText };
}
