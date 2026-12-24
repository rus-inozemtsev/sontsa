/**
 * @see https://tailwindcss.com/docs/colors#default-color-palette-reference
 */
import type { Text } from "@/editor/translator";

/** Darkest color, which needs a visible border on a dark background. */
export const BLACK = "#171717";

/** Color that is active when the editor is opened. */
export const DEFAULT_COLOR = "#c10007";

/** Colors available for shapes: the dark ones, then the light ones. */
export const COLORS: { value: string; label: Text }[] = [
  { value: BLACK, label: "Black" },
  { value: DEFAULT_COLOR, label: "Dark red" },
  { value: "#1447e6", label: "Dark blue" },
  { value: "#008236", label: "Dark green" },
  { value: "#ffffff", label: "White" },
  { value: "#ffdf20", label: "Yellow" },
  { value: "#74d4ff", label: "Light blue" },
  { value: "#fda5d5", label: "Pink" },
];
