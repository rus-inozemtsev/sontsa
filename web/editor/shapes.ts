import { getLabelLayout } from "@/editor/arrowLabel";
import { LINE_HEIGHT, measureText } from "@/editor/textSize";

export type Point = { x: number; y: number };

export type Size = { width: number; height: number };

export type Box = Point & Size;

type ShapeBase = { id: number; start: Point; end: Point; color: string };

/** Types of shapes that are defined by the start and the end of a drag. */
export type DrawnType = "arrow" | "line" | "rectangle" | "ellipse";

export type Shape = ShapeBase &
  (
    | { type: Exclude<DrawnType, "arrow">; strokeWidth: number }
    | { type: "arrow"; strokeWidth: number; label?: string }
    | { type: "pen"; strokeWidth: number; points: Point[] }
    | { type: "text"; text: string }
    | { type: "image"; url: string; source: Size; crop: Box }
  );

/** Image with the size of its source and the visible part of it, in pixels. */
export type ImageShape = Extract<Shape, { type: "image" }>;

/** Arrow with the text of its label, if there is one. */
export type ArrowShape = Extract<Shape, { type: "arrow" }>;

/** Shape that has a text the user can edit. */
export type EditableShape = Extract<Shape, { type: "text" | "arrow" }>;

export type Tool = "select" | "text" | "pen" | DrawnType;

type Edge = "start" | "end";

/** Point of a shape that resizes it: the shape points that provide each coordinate. */
export type Handle = { x: Edge; y: Edge };

/** Font size of a new text on the screen. */
export const FONT_SIZE = 24;

/** Width of the outline of a new shape on the screen. */
export const STROKE_WIDTH = 4;

/** Smallest side of a new shape on the screen. */
export const MIN_SIZE = 4;

/** Size on the screen of a shape that is added with the keyboard. */
const DEFAULT_SIZE: Size = { width: 160, height: 100 };

/** Length of the lines that form an arrowhead relative to the outline width. */
export const ARROWHEAD_RATIO = 4.5;

/** Handle that moves the end point of a shape. */
export const END_HANDLE: Handle = { x: "end", y: "end" };

const LINE_HANDLES: Handle[] = [{ x: "start", y: "start" }, END_HANDLE];

const BOX_HANDLES: Handle[] = [
  ...LINE_HANDLES,
  { x: "start", y: "end" },
  { x: "end", y: "start" },
];

/** Tells whether a shape is defined by two points and not by a box. */
export function isLinear(shape: Shape) {
  return shape.type === "line" || shape.type === "arrow";
}

/** Tells whether a shape has a text that the user can edit. */
export function isEditable(shape: Shape): shape is EditableShape {
  return shape.type === "text" || shape.type === "arrow";
}

/** Returns the text of a shape, or the label of an arrow. */
export function getText(shape: Shape) {
  if (shape.type === "text") {
    return shape.text;
  }
  return shape.type === "arrow" ? shape.label : undefined;
}

/** Returns the handles that resize a shape. */
export function getHandles(shape: Shape) {
  return isLinear(shape) ? LINE_HANDLES : BOX_HANDLES;
}

/** Returns the position of a handle. */
export function getHandlePoint(shape: Shape, handle: Handle): Point {
  return { x: shape[handle.x].x, y: shape[handle.y].y };
}

/** Returns the bounding box of a shape. */
export function getBox({ start, end }: Shape): Box {
  return {
    x: Math.min(start.x, end.x),
    y: Math.min(start.y, end.y),
    width: Math.abs(end.x - start.x),
    height: Math.abs(end.y - start.y),
  };
}

/** Returns the start and the end of a shape that fills a box. */
export function getCorners({ x, y, width, height }: Box) {
  return { start: { x, y }, end: { x: x + width, y: y + height } };
}

/** Returns the font size of a text. */
export function getFontSize(shape: Shape & { type: "text" }) {
  const lineHeight = getBox(shape).height / shape.text.split("\n").length;
  return lineHeight / LINE_HEIGHT;
}

/** Tells whether both sides of a shape on the screen are smaller than a size, by default the smallest side of a new shape. */
export function isTooSmall(shape: Shape, zoom: number, size = MIN_SIZE) {
  const { width, height } = getBox(shape);
  return width * zoom < size && height * zoom < size;
}

/** Returns the space that a shape takes outside its bounding box. */
function getOverflow(shape: Shape) {
  switch (shape.type) {
    case "image":
    case "text":
      return 0;
    case "arrow":
      return ARROWHEAD_RATIO * shape.strokeWidth;
    default:
      return shape.strokeWidth / 2;
  }
}

/**
 * Returns the smallest box that contains all shapes.
 *
 * - extends the bounding box of each shape by its overflow
 * - adds the plates of the arrow labels
 * - joins the boxes
 */
export function getBounds(shapes: Shape[]): Box {
  const boxes = shapes.flatMap((shape) => {
    const { x, y, width, height } = getBox(shape);
    const overflow = getOverflow(shape);
    const box = {
      left: x - overflow,
      top: y - overflow,
      right: x + width + overflow,
      bottom: y + height + overflow,
    };
    if (shape.type !== "arrow" || !shape.label) {
      return box;
    }
    const { plate } = getLabelLayout(shape, shape.label);
    const plateBox = {
      left: plate.x,
      top: plate.y,
      right: plate.x + plate.width,
      bottom: plate.y + plate.height,
    };
    return [box, plateBox];
  });
  const x = Math.min(...boxes.map(({ left }) => left));
  const y = Math.min(...boxes.map(({ top }) => top));
  return {
    x,
    y,
    width: Math.max(...boxes.map(({ right }) => right)) - x,
    height: Math.max(...boxes.map(({ bottom }) => bottom)) - y,
  };
}

/** Moves a shape by an offset. */
export function moveShape(shape: Shape, dx: number, dy: number): Shape {
  return {
    ...shape,
    start: { x: shape.start.x + dx, y: shape.start.y + dy },
    end: { x: shape.end.x + dx, y: shape.end.y + dy },
  };
}

/** Returns the points that define the position of a shape: both ends of a line, or the top left and the bottom right corner. */
export function getPosition(shape: Shape) {
  const { start, end } = shape;
  return isLinear(shape) ? { start, end } : getCorners(getBox(shape));
}

/**
 * Places a shape at a position.
 *
 * - line, arrow, rectangle or ellipse with both points — changes both points
 * - otherwise — moves the whole shape to the start point and keeps its size
 */
export function placeShape(shape: Shape, start: Point, end?: Point): Shape {
  const canResize =
    isLinear(shape) || shape.type === "rectangle" || shape.type === "ellipse";
  if (end && canResize) {
    return { ...shape, start, end };
  }
  const position = getPosition(shape);
  return moveShape(
    shape,
    start.x - position.start.x,
    start.y - position.start.y,
  );
}

/** Returns the start and the end of a new shape with the default size around a point. */
export function getDefaultCorners(
  type: DrawnType,
  center: Point,
  zoom: number,
) {
  const width = DEFAULT_SIZE.width / zoom;
  const height =
    type === "line" || type === "arrow" ? 0 : DEFAULT_SIZE.height / zoom;
  return getCorners({
    x: center.x - width / 2,
    y: center.y - height / 2,
    width,
    height,
  });
}

/**
 * Moves a shape between the layers.
 *
 * - finds the layer of the shape, counted from the bottom
 * - shifts it by the offset and keeps it between the bottom and the top layer
 * - returns the shapes in the new order
 */
export function moveLayer(shapes: Shape[], id: number, offset: number) {
  const index = shapes.findIndex((shape) => shape.id === id);
  const target = Math.min(shapes.length - 1, Math.max(0, index + offset));
  const reordered = shapes.filter((shape) => shape.id !== id);
  reordered.splice(target, 0, shapes[index]);
  return reordered;
}

/**
 * Replaces the text of a shape.
 *
 * - arrow — replaces its label
 * - text — keeps its top left corner, font size and color
 */
export function replaceText(shape: EditableShape, text: string): Shape {
  if (shape.type === "arrow") {
    return { ...shape, label: text };
  }
  const { x, y } = getBox(shape);
  const size = measureText(text, getFontSize(shape));
  return { ...shape, text, ...getCorners({ x, y, ...size }) };
}
