/**
 * @see https://tailwindcss.com/docs/colors#default-color-palette-reference
 * @see https://www.w3.org/TR/AERT/#color-contrast
 */
import type { Text } from "@/editor/translator";

/** Darkest color, which needs a visible border on a dark background. */
export const BLACK = "#171717";

/** Color that is active when the editor is opened. */
export const DEFAULT_COLOR = "#c10007";

/** Lightest color. */
const WHITE = "#ffffff";

/** Colors available for shapes: the dark ones, then the light ones. */
export const COLORS: { value: string; label: Text }[] = [
  { value: BLACK, label: "Black" },
  { value: DEFAULT_COLOR, label: "Dark red" },
  { value: "#1447e6", label: "Dark blue" },
  { value: "#008236", label: "Dark green" },
  { value: WHITE, label: "White" },
  { value: "#ffdf20", label: "Yellow" },
  { value: "#74d4ff", label: "Light blue" },
  { value: "#fda5d5", label: "Pink" },
];

/** Smallest brightness of a color that needs a dark text. */
const LIGHT_BRIGHTNESS = 150;

/**
 * Returns the color of a text that is readable on a color of a shape.
 *
 * - calculates the perceived brightness of the color
 * - light color — returns the darkest color
 * - dark color — returns the lightest color
 */
export function getTextColor(background: string) {
  const [red, green, blue] = [1, 3, 5].map((index) =>
    parseInt(background.slice(index, index + 2), 16),
  );
  const brightness = 0.299 * red + 0.587 * green + 0.114 * blue;
  return brightness < LIGHT_BRIGHTNESS ? WHITE : BLACK;
}
