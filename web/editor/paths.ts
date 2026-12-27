import { ARROWHEAD_RATIO, type Point, type Shape } from "@/editor/shapes";

/** Angle between an arrow and each line of its arrowhead, in radians. */
const ARROWHEAD_ANGLE = Math.PI / 6;

/**
 * Converts a freehand stroke to the geometry of a shape.
 *
 * - finds the bounding box of the points
 * - converts the points to fractions of the box sides
 */
export function getStrokeGeometry(points: Point[]) {
  const xs = points.map(({ x }) => x);
  const ys = points.map(({ y }) => y);
  const start = { x: Math.min(...xs), y: Math.min(...ys) };
  const end = { x: Math.max(...xs), y: Math.max(...ys) };
  const width = end.x - start.x || 1;
  const height = end.y - start.y || 1;
  return {
    start,
    end,
    points: points.map(({ x, y }) => ({
      x: (x - start.x) / width,
      y: (y - start.y) / height,
    })),
  };
}

/**
 * Builds the smooth SVG path of a freehand stroke.
 *
 * - converts the points from fractions of the box sides to scene coordinates
 * - connects the midpoints of adjacent points with quadratic curves
 * - ends the path at the last point
 */
export function getStrokePath({ start, end }: Shape, fractions: Point[]) {
  const points = fractions.map(({ x, y }) => ({
    x: start.x + x * (end.x - start.x),
    y: start.y + y * (end.y - start.y),
  }));
  const curves = points.slice(1).map((point, index) => {
    const previous = points[index];
    const middle = {
      x: (previous.x + point.x) / 2,
      y: (previous.y + point.y) / 2,
    };
    return `Q ${previous.x} ${previous.y} ${middle.x} ${middle.y}`;
  });
  const last = points[points.length - 1];
  return `M ${points[0].x} ${points[0].y} ${curves.join(" ")} L ${last.x} ${last.y}`;
}

/**
 * Builds the SVG path of an arrow.
 *
 * - draws a line from the start to the end
 * - draws two arrowhead lines from the end
 */
export function getArrowPath({ start, end }: Shape, strokeWidth: number) {
  const length = ARROWHEAD_RATIO * strokeWidth;
  const angle = Math.atan2(end.y - start.y, end.x - start.x);
  const [left, right] = [-ARROWHEAD_ANGLE, ARROWHEAD_ANGLE].map((offset) => {
    const x = end.x - length * Math.cos(angle + offset);
    const y = end.y - length * Math.sin(angle + offset);
    return `${x} ${y}`;
  });
  return `M ${start.x} ${start.y} L ${end.x} ${end.y} M ${left} L ${end.x} ${end.y} L ${right}`;
}
