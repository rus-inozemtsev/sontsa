import {
  getBox,
  getHandlePoint,
  type Handle,
  isLinear,
  MIN_SIZE,
  type Point,
  type Shape,
} from "@/editor/shapes";

/**
 * Returns the width-to-height ratio that a shape keeps while it is resized.
 *
 * - text and image — their current ratio
 * - rectangle and ellipse — equal sides if the Shift key is pressed
 * - otherwise — no ratio
 */
function getLockedRatio(shape: Shape, isShiftPressed: boolean) {
  if (shape.type === "text" || shape.type === "image") {
    const { width, height } = getBox(shape);
    return width / height;
  }
  if (
    isShiftPressed &&
    (shape.type === "rectangle" || shape.type === "ellipse")
  ) {
    return 1;
  }
  return null;
}

/**
 * Moves a handle of a shape to a point.
 *
 * - keeps the opposite handle in place
 * - line or arrow with the Shift key — places both ends on the nearest horizontal or vertical
 * - if the ratio is locked — moves the point to the nearest larger box with this ratio
 * - returns the resized shape
 */
export function resizeShape(
  shape: Shape,
  handle: Handle,
  pointer: Point,
  isShiftPressed: boolean,
): Shape {
  let { x, y } = pointer;
  const ratio = getLockedRatio(shape, isShiftPressed);
  const anchor = getHandlePoint(shape, {
    x: handle.x === "start" ? "end" : "start",
    y: handle.y === "start" ? "end" : "start",
  });
  if (isShiftPressed && isLinear(shape)) {
    if (Math.abs(x - anchor.x) >= Math.abs(y - anchor.y)) {
      y = anchor.y;
    } else {
      x = anchor.x;
    }
  }
  if (ratio !== null) {
    const width = Math.max(
      Math.abs(x - anchor.x),
      Math.abs(y - anchor.y) * ratio,
      MIN_SIZE,
    );
    x = anchor.x + (x < anchor.x ? -width : width);
    y = anchor.y + (y < anchor.y ? -width : width) / ratio;
  }

  const resized = {
    ...shape,
    start: { ...shape.start },
    end: { ...shape.end },
  };
  resized[handle.x].x = x;
  resized[handle.y].y = y;
  return resized;
}

/**
 * Changes the size of a shape by an offset.
 *
 * - line or arrow — moves the end point
 * - otherwise — moves the bottom right corner and keeps the smallest side
 * - if the ratio is locked — changes both sides in proportion
 */
export function growShape(shape: Shape, dx: number, dy: number): Shape {
  const { start, end } = shape;
  if (isLinear(shape)) {
    return { ...shape, end: { x: end.x + dx, y: end.y + dy } };
  }
  const { x, y, width, height } = getBox(shape);
  const ratio = getLockedRatio(shape, false);
  const growX = ratio === null ? dx : dx + dy * ratio;
  const growY = ratio === null ? dy : dy + dx / ratio;
  const corner = {
    x: x + Math.max(Math.min(width, MIN_SIZE), width + growX),
    y: y + Math.max(Math.min(height, MIN_SIZE), height + growY),
  };
  const handle: Handle = {
    x: start.x <= end.x ? "end" : "start",
    y: start.y <= end.y ? "end" : "start",
  };
  return resizeShape(shape, handle, corner, false);
}
