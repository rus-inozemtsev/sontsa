/**
 * @see https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/path
 */
import {
  GRID,
  ILLUSTRATIONS,
  type IllustrationName,
} from "@/lib/illustrations";

/** Half of the size of a cross, in cells of the pattern. */
const ARM = 0.32;

/** Letters of the patterns with the classes of their colors. */
const COLORS = [
  { mark: "o", className: "stroke-brand-outline" },
  { mark: "X", className: "stroke-brand-picture" },
];

/**
 * Returns the path of all crosses that a letter marks in a pattern.
 *
 * - finds the cells with the letter
 * - draws two diagonal lines in each of them
 */
function drawCrosses(rows: string[], mark: string) {
  return rows
    .flatMap((row, y) =>
      [...row].map((cell, x) =>
        cell === mark
          ? `M${(x - ARM).toFixed(2)} ${(y - ARM).toFixed(2)}l.64 .64m0-.64l-.64 .64`
          : "",
      ),
    )
    .join("");
}

type IllustrationProps = { name: IllustrationName; className: string };

/** Renders a decorative picture made of cross-stitches. */
export function Illustration({ name, className }: IllustrationProps) {
  return (
    <svg
      viewBox={`-0.5 -0.5 ${GRID} ${GRID}`}
      className={`fill-none ${className}`}
      strokeWidth={0.29}
      strokeLinecap="round"
      aria-hidden="true"
    >
      {COLORS.map((color) => (
        <path
          key={color.mark}
          d={drawCrosses(ILLUSTRATIONS[name], color.mark)}
          className={color.className}
        />
      ))}
    </svg>
  );
}
