import {
  clampPoint,
  type CropDraft,
  getUncropped,
  moveFrame,
} from "@/editor/crop";
import { resizeShape } from "@/editor/resize";
import { getStrokeGeometry } from "@/editor/paths";
import {
  getBox,
  type Handle,
  moveShape,
  type Point,
  type Shape,
} from "@/editor/shapes";
import type { View } from "@/editor/view";

/** Pointer action that changes a shape on the canvas, with the shape as it was at the start. */
export type ShapeDrag =
  | { type: "move"; shape: Shape; from: Point }
  | { type: "resize"; shape: Shape; handle: Handle; isNew: boolean }
  | { type: "stroke"; shape: Shape; points: Point[] };

/** Pointer action that changes the crop frame, with the frame as it was at the start. */
export type CropDrag =
  | { type: "crop"; shape: Shape; handle: Handle; previous: Shape }
  | { type: "crop-move"; shape: Shape; from: Point };

/** Pointer action that moves the visible part of the scene. */
type PanDrag = { type: "pan"; view: View; from: Point };

/** Pointer action in progress. */
export type Drag = ShapeDrag | CropDrag | PanDrag;

/** Returns the shape changed by a pointer action. A stroke gets the new point. */
export function dragShape(
  drag: ShapeDrag,
  point: Point,
  isShiftPressed: boolean,
): Shape {
  if (drag.type === "stroke") {
    drag.points.push(point);
    return { ...drag.shape, ...getStrokeGeometry(drag.points) };
  }
  if (drag.type === "move") {
    const { shape, from } = drag;
    return moveShape(shape, point.x - from.x, point.y - from.y);
  }
  return resizeShape(drag.shape, drag.handle, point, isShiftPressed);
}

/** Returns the crop frame changed by a pointer action. */
export function dragFrame(
  drag: CropDrag,
  { image }: CropDraft,
  point: Point,
): Shape {
  if (drag.type === "crop-move") {
    const { shape, from } = drag;
    return moveFrame(image, shape, point.x - from.x, point.y - from.y);
  }
  const box = getBox(getUncropped(image));
  return resizeShape(drag.shape, drag.handle, clampPoint(point, box), false);
}
