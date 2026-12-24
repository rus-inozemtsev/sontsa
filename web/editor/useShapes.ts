/**
 * @see https://react.dev/reference/react/useState#updating-state-based-on-the-previous-state
 */
import { useRef, useState } from "react";
import type { Shape } from "@/editor/shapes";

/** Shapes of the canvas, the id of the selected one and the actions that change them. */
export type ShapeStore = ReturnType<typeof useShapes>;

/** Keeps the shapes of the canvas and the id of the selected one. */
export function useShapes() {
  const lastIdRef = useRef(0);
  const [shapes, setShapes] = useState<Shape[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  /** Returns an id for a new shape. */
  function createId() {
    return ++lastIdRef.current;
  }

  /** Shows the shapes of another scene and clears the selection. */
  function replaceShapes(next: Shape[]) {
    lastIdRef.current = Math.max(0, ...next.map(({ id }) => id));
    setSelectedId(null);
    setShapes(next);
  }

  /** Adds a shape on top of the others and selects it. */
  function addShape(shape: Shape) {
    setShapes((current) => [...current, shape]);
    setSelectedId(shape.id);
  }

  /** Changes the shape with an id. */
  function changeShape(id: number, change: (shape: Shape) => Shape) {
    setShapes((current) =>
      current.map((item) => (item.id === id ? change(item) : item)),
    );
  }

  /** Replaces the shape that has the same id. */
  function updateShape(shape: Shape) {
    changeShape(shape.id, () => shape);
  }

  /** Removes a shape and clears the selection. */
  function removeShape(id: number) {
    setShapes((current) => current.filter((shape) => shape.id !== id));
    setSelectedId(null);
  }

  return {
    shapes,
    setShapes,
    selectedId,
    setSelectedId,
    createId,
    replaceShapes,
    addShape,
    changeShape,
    updateShape,
    removeShape,
  };
}
