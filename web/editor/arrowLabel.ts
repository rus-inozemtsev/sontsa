/**
 * @see https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/d
 * @see https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/clip-rule
 */
import type { ArrowShape, Box, Point, Size } from "@/editor/shapes";
import { LINE_HEIGHT, measureText } from "@/editor/textSize";

/** Opacity of the plate under a label. */
export const PLATE_OPACITY = 0.85;

/** Font size of a label relative to the outline width of its arrow. */
const FONT_RATIO = 6;

/** Space above and below the text of a label relative to the outline width. */
const PADDING_Y_RATIO = 1;

/** Space to the left and to the right of the text of a label relative to the outline width. */
const PADDING_X_RATIO = 2.5;

/** Corner radius of a plate relative to the outline width. */
const RADIUS_RATIO = 1.5;

/** Length at the tip of an arrow that a plate does not take, relative to the outline width. */
const TIP_RATIO = 4;

/** Smallest length of the visible parts of an arrow with a plate in the middle, relative to the outline width. */
const VISIBLE_RATIO = 10;

/** Space around an arrow that contains its arrowhead, relative to the outline width. */
const MARGIN_RATIO = 10;

/** Distance from the center of a line to its baseline relative to the font size. */
const BASELINE_RATIO = 0.385;

/** Line of a label with the horizontal center and the baseline of its text. */
type LabelLine = Point & { text: string };

/** Geometry of a label: the plate, its corner radius, the font size, the vertical padding and the lines. */
export type LabelLayout = {
  plate: Box;
  radius: number;
  fontSize: number;
  paddingY: number;
  lines: LabelLine[];
};

/**
 * Returns the center of the plate on an arrow.
 *
 * - finds the length of the arrow that the plate covers
 * - long arrow — returns the middle of the arrow without its tip
 * - short arrow — returns the point behind the start at which the plate touches the start
 */
export function getPlateCenter(
  { start, end, strokeWidth }: ArrowShape,
  { width, height }: Size,
): Point {
  const length = Math.hypot(end.x - start.x, end.y - start.y);
  const x = length > 0 ? (end.x - start.x) / length : 1;
  const y = length > 0 ? (end.y - start.y) / length : 0;
  const covered = width * Math.abs(x) + height * Math.abs(y);
  const offset =
    length >= covered + VISIBLE_RATIO * strokeWidth
      ? (length - TIP_RATIO * strokeWidth) / 2
      : -Math.min(width / 2 / Math.abs(x), height / 2 / Math.abs(y));
  return { x: start.x + x * offset, y: start.y + y * offset };
}

/**
 * Returns the geometry of a label on an arrow.
 *
 * - measures the text
 * - adds the padding and keeps the plate at least as wide as it is high
 * - places the plate on the arrow and the lines on the plate
 */
export function getLabelLayout(arrow: ArrowShape, label: string): LabelLayout {
  const { strokeWidth } = arrow;
  const fontSize = FONT_RATIO * strokeWidth;
  const paddingY = PADDING_Y_RATIO * strokeWidth;
  const text = measureText(label, fontSize);
  const height = text.height + 2 * paddingY;
  const width = Math.max(
    height,
    text.width + 2 * PADDING_X_RATIO * strokeWidth,
  );
  const center = getPlateCenter(arrow, { width, height });
  const plate = {
    x: center.x - width / 2,
    y: center.y - height / 2,
    width,
    height,
  };
  return {
    plate,
    radius: RADIUS_RATIO * strokeWidth,
    fontSize,
    paddingY,
    lines: label.split("\n").map((line, index) => ({
      text: line,
      x: center.x,
      y:
        plate.y +
        paddingY +
        (index + 0.5) * fontSize * LINE_HEIGHT +
        BASELINE_RATIO * fontSize,
    })),
  };
}

/** Builds the SVG path of a plate. */
export function getPlatePath({ plate, radius: r }: LabelLayout) {
  const { x, y, width, height } = plate;
  const arc = `a ${r} ${r} 0 0 1`;
  return [
    `M ${x + r} ${y}`,
    `h ${width - 2 * r} ${arc} ${r} ${r}`,
    `v ${height - 2 * r} ${arc} ${-r} ${r}`,
    `h ${2 * r - width} ${arc} ${-r} ${-r}`,
    `v ${2 * r - height} ${arc} ${r} ${-r} Z`,
  ].join(" ");
}

/**
 * Builds the SVG path of the area around a plate, for the even-odd fill rule.
 *
 * - draws a box that contains the arrow and the plate
 * - draws the plate as a hole in it
 */
export function getPlateCutout(
  { start, end, strokeWidth }: ArrowShape,
  layout: LabelLayout,
) {
  const { plate } = layout;
  const margin = MARGIN_RATIO * strokeWidth;
  const left = Math.min(start.x, end.x, plate.x) - margin;
  const top = Math.min(start.y, end.y, plate.y) - margin;
  const right = Math.max(start.x, end.x, plate.x + plate.width) + margin;
  const bottom = Math.max(start.y, end.y, plate.y + plate.height) + margin;
  return `M ${left} ${top} H ${right} V ${bottom} H ${left} Z ${getPlatePath(layout)}`;
}
