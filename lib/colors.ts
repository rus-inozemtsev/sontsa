/**
 * @see https://tailwindcss.com/docs/colors
 */

/** Color that is active when the editor is opened. */
export const DEFAULT_COLOR = "var(--color-red-700)";

/** Colors available for shapes: the dark ones, then the light ones. */
export const COLORS = [
  { value: "var(--color-neutral-900)", name: "black" },
  { value: DEFAULT_COLOR, name: "darkRed" },
  { value: "var(--color-blue-700)", name: "darkBlue" },
  { value: "var(--color-green-700)", name: "darkGreen" },
  { value: "var(--color-white)", name: "white" },
  { value: "var(--color-yellow-300)", name: "yellow" },
  { value: "var(--color-sky-300)", name: "lightBlue" },
  { value: "var(--color-pink-300)", name: "pink" },
] as const;

export type ColorName = (typeof COLORS)[number]["name"];
