/**
 * @see https://react.dev/reference/react/useState
 */
import { useState } from "react";
import {
  FONT_SIZE,
  getBox,
  getCorners,
  getFontSize,
  type EditableShape,
  type Point,
  type Shape,
} from "@/editor/shapes";
import { measureText } from "@/editor/textSize";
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
    changeShape,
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

  /**
   * Opens the text field with the text of a shape and activates its color.
   *
   * - arrow — edits its label, or starts an empty one
   * - text — edits it at its place
   */
  function editText(shape: EditableShape) {
    setColor(shape.color);
    if (shape.type === "arrow") {
      openTextField({ type: "label", id: shape.id, text: shape.label ?? "" });
      return;
    }
    const { x, y } = getBox(shape);
    openTextField({
      type: "text",
      id: shape.id,
      start: { x, y },
      fontSize: getFontSize(shape),
      text: shape.text,
    });
  }

  /** Opens an empty text field at a point of the scene. */
  function addText(start: Point) {
    openTextField({
      type: "text",
      id: createId(),
      start,
      fontSize: FONT_SIZE / zoom,
      text: "",
    });
  }

  /** Replaces the text that is being typed. */
  function changeText(text: string) {
    setTextDraft((draft) => draft && { ...draft, text });
  }

  /**
   * Applies the typed label to its arrow.
   *
   * - blank label — removes it
   * - unchanged label and color — keeps the arrow as it is
   * - selects the arrow unless another shape is already selected
   */
  function commitLabel(id: number, text: string) {
    const label = text.trim() ? text : undefined;
    changeShape(id, (shape) =>
      shape.type !== "arrow" || (shape.label === label && shape.color === color)
        ? shape
        : { ...shape, color, label },
    );
    setSelectedId((current) => current ?? id);
  }

  /**
   * Applies the typed text to its shape.
   *
   * - blank text — removes its shape
   * - existing shape — replaces it
   * - otherwise — adds a new shape
   */
  function commitTextShape({
    id,
    text,
    start,
    fontSize,
  }: TextDraft & { type: "text" }) {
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
  }

  /** Applies the typed text or label and closes the text field. */
  function commitText() {
    if (textDraft?.type === "label") {
      commitLabel(textDraft.id, textDraft.text);
    } else if (textDraft) {
      commitTextShape(textDraft);
    }
    setTextDraft(null);
  }

  return {
    textDraft,
    setTextDraft,
    editText,
    addText,
    changeText,
    commitText,
  };
}
