/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/font
 * @see https://developer.mozilla.org/en-US/docs/Web/API/FontFaceSet/load
 */

/** Font family of the texts on the canvas. Matches the `--font-canvas` variable of the styles. */
const CANVAS_FONT = '"Manrope Variable", sans-serif';

/** Characters of the alphabets whose font files are loaded at the start. */
const SAMPLE = "AЯўґ";

/** Returns the value of the `font` property of a drawing context for a text on the canvas. */
export function getCanvasFont(fontSize: number) {
  return `${fontSize}px ${CANVAS_FONT}`;
}

/** Loads the font of the texts on the canvas. A failure is written to the console. */
export async function loadCanvasFont() {
  try {
    await document.fonts.load(getCanvasFont(16), SAMPLE);
  } catch (error) {
    console.error("Failed to load the font of the canvas:", error);
  }
}
