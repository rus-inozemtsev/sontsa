/**
 * @see https://react.dev/reference/react/useState
 */
import { useState } from "react";
import { growFrame, moveFrame } from "@/editor/crop";
import { growShape } from "@/editor/resize";
import {
  getDefaultCorners,
  isEditable,
  moveShape,
  type Shape,
  STROKE_WIDTH,
  type Tool,
} from "@/editor/shapes";
import type { useCrop } from "@/editor/useCrop";
import { type ArrowPress, useObjectKeys } from "@/editor/useObjectKeys";
import type { ShapeStore } from "@/editor/useShapes";
import type { useTextTool } from "@/editor/useTextTool";
import type { useView } from "@/editor/useView";
import { toScene } from "@/editor/view";

/** Distances on the screen by which an arrow key moves or resizes an object, without and with Shift. */
const NUDGE_STEP = { normal: 1, fast: 10 };

/** Distances by which an arrow key moves the canvas, without and with Shift. */
const PAN_STEP = { normal: 50, fast: 250 };

type CanvasKeysOptions = {
  store: ShapeStore;
  crop: Pick<ReturnType<typeof useCrop>, "cropDraft" | "setCropDraft">;
  text: Pick<
    ReturnType<typeof useTextTool>,
    "textDraft" | "editText" | "addText"
  >;
  canvas: Pick<ReturnType<typeof useView>, "view" | "setView" | "getCenter">;
  tool: Tool;
  setTool: (tool: Tool) => void;
  color: string;
  selected: Shape | undefined;
  /** Tells whether a pointer action is in progress. */
  isDragged: () => boolean;
  /** Runs when a key ends the selection of the whole scene. */
  onSceneDeselect: () => void;
};

/**
 * Selects, moves, resizes and adds shapes with the keyboard.
 *
 * - returns whether an arrow key is changing a shape and the function that forgets it
 */
export function useCanvasKeys({
  store,
  crop: { cropDraft, setCropDraft },
  text: { textDraft, editText, addText },
  canvas: { view, setView, getCenter },
  tool,
  setTool,
  color,
  selected,
  isDragged,
  onSceneDeselect,
}: CanvasKeysOptions) {
  const { shapes, setSelectedId, createId, addShape, changeShape } = store;
  const [isNudging, setIsNudging] = useState(false);

  /**
   * Selects the next or the previous shape and activates the selection tool.
   *
   * - text or crop in progress — returns false
   * - no more shapes in this direction — clears the selection and returns false
   * - otherwise — selects the shape and returns true
   */
  function handleStep(offset: number) {
    if (textDraft || cropDraft) {
      return false;
    }
    const first = offset > 0 ? -1 : shapes.length;
    const index = selected ? shapes.indexOf(selected) : first;
    const next = shapes[index + offset];
    onSceneDeselect();
    setSelectedId(next?.id ?? null);
    if (next) {
      setTool("select");
    }
    return next !== undefined;
  }

  /**
   * Handles a press of an arrow key.
   *
   * - pointer action or text input in progress — does nothing
   * - crop in progress — moves or resizes the crop frame
   * - selected shape — moves or resizes it
   * - otherwise — moves the visible part of the scene
   */
  function handleArrow({ direction, isFast, isResizing }: ArrowPress) {
    if (isDragged() || textDraft) {
      return;
    }
    const speed = isFast ? "fast" : "normal";
    const dx = (direction.x * NUDGE_STEP[speed]) / view.zoom;
    const dy = (direction.y * NUDGE_STEP[speed]) / view.zoom;
    if (cropDraft) {
      const change = isResizing ? growFrame : moveFrame;
      const { image, frame } = cropDraft;
      setCropDraft({ image, frame: change(image, frame, dx, dy) });
    } else if (selected) {
      setIsNudging(true);
      const change = isResizing ? growShape : moveShape;
      changeShape(selected.id, (shape) => change(shape, dx, dy));
    } else if (!isResizing) {
      setView((current) => ({
        ...current,
        x: current.x - direction.x * PAN_STEP[speed],
        y: current.y - direction.y * PAN_STEP[speed],
      }));
    }
  }

  /**
   * Handles a press of the Enter key.
   *
   * - text or crop in progress — does nothing
   * - selected text or arrow — edits its text
   * - text tool — opens a text field in the center of the canvas
   * - tool that draws a shape by two points — adds a shape in the center of the canvas
   * - activates the selection tool after an object is added
   */
  function handleEnter() {
    if (textDraft || cropDraft) {
      return;
    }
    if (selected && isEditable(selected)) {
      editText(selected);
    }
    if (tool === "select" || tool === "pen") {
      return;
    }
    const center = toScene(view, getCenter());
    if (tool === "text") {
      addText(center);
    } else {
      addShape({
        id: createId(),
        type: tool,
        color,
        strokeWidth: STROKE_WIDTH / view.zoom,
        ...getDefaultCorners(tool, center, view.zoom),
      });
    }
    setTool("select");
  }

  /** Ends the change of a shape by an arrow key. */
  function endNudge() {
    setIsNudging(false);
  }

  useObjectKeys({
    onStep: handleStep,
    onArrow: handleArrow,
    onArrowEnd: endNudge,
    onEnter: handleEnter,
  });

  return { isNudging, endNudge };
}
