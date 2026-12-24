/**
 * @see https://react.dev/reference/react-dom/components#all-svg-components
 */
import type { PointerEvent } from "react";
import {
  getBox,
  getHandlePoint,
  getHandles,
  type Handle,
  isLinear,
  type Shape,
} from "@/editor/shapes";

/** Radius of the resize handles on the screen. */
const HANDLE_RADIUS = 6;

/** Largest radius of the area around a handle that a finger can press, on the screen. */
const TOUCH_RADIUS = 22;

/** Width of the outline on the screen. */
export const OUTLINE_WIDTH = 2;

type ShapeFrameProps = {
  shape: Shape;
  zoom: number;
  onHandlePointerDown: (event: PointerEvent, handle: Handle) => void;
};

/**
 * Renders the outline and the resize handles of a shape.
 *
 * - shows the outline if the shape is defined by a box
 * - shows a circle for each handle
 * - on a touch screen — adds a transparent area around the handle, smaller for a small shape
 * - keeps the size on the screen at any scale of the scene
 */
export function ShapeFrame({
  shape,
  zoom,
  onHandlePointerDown,
}: ShapeFrameProps) {
  const { width, height } = getBox(shape);
  const touchRadius = Math.min(
    TOUCH_RADIUS / zoom,
    Math.max(HANDLE_RADIUS / zoom, Math.max(width, height) / 3),
  );
  return (
    <g
      className="fill-white stroke-blue-500"
      strokeWidth={OUTLINE_WIDTH / zoom}
    >
      {!isLinear(shape) && (
        <rect {...getBox(shape)} pointerEvents="none" className="fill-none" />
      )}
      {getHandles(shape).map((handle) => {
        const { x, y } = getHandlePoint(shape, handle);
        return (
          <g
            key={`${handle.x}-${handle.y}`}
            className="cursor-pointer"
            onPointerDown={(event) => onHandlePointerDown(event, handle)}
          >
            <circle
              cx={x}
              cy={y}
              r={touchRadius}
              className="hidden fill-transparent stroke-none pointer-coarse:inline"
            />
            <circle cx={x} cy={y} r={HANDLE_RADIUS / zoom} />
          </g>
        );
      })}
    </g>
  );
}
