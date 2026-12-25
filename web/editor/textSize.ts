/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/measureText
 */
import { getCanvasFont } from "@/editor/canvasFont";

/** Line height of a text relative to its font size. */
export const LINE_HEIGHT = 1.25;

/**
 * Measures a text at a font size.
 *
 * - measures each line with the font of the canvas
 * - returns the width of the longest line and the total height
 */
export function measureText(text: string, fontSize: number) {
  const context = document.createElement("canvas").getContext("2d")!;
  context.font = getCanvasFont(fontSize);
  const lines = text.split("\n");
  return {
    width: Math.max(...lines.map((line) => context.measureText(line).width)),
    height: lines.length * fontSize * LINE_HEIGHT,
  };
}
