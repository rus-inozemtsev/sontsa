/**
 * @see https://react.dev/reference/react-dom/components#all-svg-components
 */
import type { SVGProps } from "react";

/** Distance from the center of the ornament to its outermost cross, in crosses. */
const RADIUS = 3;

/** Rows of the ornament from the center: distances of the crosses from the vertical axis. */
const ROWS = [[0, 2, 3], [1, 2], [0, 1, 2], [0]];

const OFFSETS = Array.from({ length: 2 * RADIUS + 1 }, (_, i) => i - RADIUS);

/** Centers of all crosses. */
const CROSSES = OFFSETS.flatMap((y) =>
  OFFSETS.filter((x) => ROWS[Math.abs(y)].includes(Math.abs(x))).map((x) => ({
    x,
    y,
  })),
);

/** Delay between the appearance of adjacent rings of crosses, in milliseconds. */
const RING_DELAY = 110;

/** Renders one cross of the ornament in the current text color with the center at the origin and the size of one unit. */
function Cross(props: SVGProps<SVGPathElement>) {
  return (
    <path
      d="M-.32-.32 .32 .32M.32-.32-.32 .32"
      stroke="currentColor"
      strokeWidth={0.27}
      strokeLinecap="round"
      {...props}
    />
  );
}

/**
 * Renders the product ornament as an SVG group with the center at the origin.
 *
 * - draws each cross at its position, one unit per cross
 * - if animated — shows the crosses from the center to the edges
 */
export function Ornament({ isAnimated = false }: { isAnimated?: boolean }) {
  return (
    <g>
      {CROSSES.map(({ x, y }) => (
        <g key={`${x} ${y}`} transform={`translate(${x} ${y})`}>
          <Cross
            className={isAnimated ? "animate-stitch" : undefined}
            style={
              isAnimated
                ? { animationDelay: `${Math.hypot(x, y) * RING_DELAY}ms` }
                : undefined
            }
          />
        </g>
      ))}
    </g>
  );
}
