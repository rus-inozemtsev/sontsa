"use client";

/**
 * @see https://react.dev/reference/react/useEffect
 * @see https://react.dev/reference/react-dom/flushSync
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events
 * @see https://developer.mozilla.org/en-US/docs/Web/API/SVGGraphicsElement/getScreenCTM
 */
import {
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { DEFAULT_COLOR } from "@/lib/colors";
import type { DrawingLabels } from "@/lib/content";
import { downloadPage } from "@/lib/download";
import { ShapeView } from "@/components/ShapeView";
import { Toolbar } from "@/components/Toolbar";
import {
  END_HANDLE,
  FONT_SIZE,
  getBox,
  getHandlePoint,
  getHandles,
  getStrokeGeometry,
  type Handle,
  isLinear,
  isTooSmall,
  LINE_HEIGHT,
  measureText,
  moveShape,
  type Point,
  resizeShape,
  type Shape,
  type Tool,
} from "@/lib/shapes";

/** Radius of the resize handles. */
const HANDLE_RADIUS = 6;

/** Pointer action in progress with the shape as it was at the start. */
type Drag =
  | { type: "move"; shape: Shape; from: Point }
  | { type: "resize"; shape: Shape; handle: Handle; isNew: boolean }
  | { type: "stroke"; shape: Shape; points: Point[] };

/**
 * Renders a toolbar and a layer for drawing over the nearest positioned ancestor.
 *
 * - draws a new shape with the active tool
 * - moves, resizes, recolors and deletes the selected shape
 * - saves the page with the drawing as a PNG picture
 * - passes pointer events to the page while the selection tool is active
 */
export function DrawingLayer({ labels }: { labels: DrawingLabels }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const lastIdRef = useRef(0);
  const [shapes, setShapes] = useState<Shape[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [tool, setTool] = useState<Tool>("select");
  const [color, setColor] = useState<string>(DEFAULT_COLOR);
  const [textDraft, setTextDraft] = useState<Point | null>(null);
  const [text, setText] = useState("");

  const selected = shapes.find((shape) => shape.id === selectedId);

  /** Adds a shape on top of the others and selects it. */
  function addShape(shape: Shape) {
    setShapes((current) => [...current, shape]);
    setSelectedId(shape.id);
  }

  /** Replaces the shape that has the same id. */
  function updateShape(shape: Shape) {
    setShapes((current) =>
      current.map((item) => (item.id === shape.id ? shape : item)),
    );
  }

  /** Removes a shape and clears the selection. */
  function removeShape(id: number) {
    setShapes((current) => current.filter((shape) => shape.id !== id));
    setSelectedId(null);
  }

  useEffect(() => {
    if (selectedId === null || textDraft) {
      return;
    }
    const id = selectedId;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Backspace" || event.key === "Delete") {
        removeShape(id);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedId, textDraft]);

  useEffect(() => {
    function clearSelection() {
      setSelectedId(null);
    }
    window.addEventListener("pointerdown", clearSelection);
    return () => window.removeEventListener("pointerdown", clearSelection);
  }, []);

  /** Converts the pointer position to scene coordinates. */
  function getPoint(event: MouseEvent): Point {
    const matrix = svgRef.current!.getScreenCTM()!.inverse();
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      matrix,
    );
    return { x, y };
  }

  /** Starts a pointer action and directs all pointer events to the scene. */
  function startDrag(event: PointerEvent, drag: Drag) {
    event.stopPropagation();
    svgRef.current!.setPointerCapture(event.pointerId);
    dragRef.current = drag;
  }

  /**
   * Starts to draw at the pressed point.
   *
   * - pen — adds a freehand stroke and starts to extend it
   * - other drawing tools — add a shape and start to resize it
   */
  function handleScenePointerDown(event: PointerEvent) {
    if (event.button !== 0 || tool === "text" || tool === "select") {
      return;
    }
    const point = getPoint(event);
    if (tool === "pen") {
      const points = [point];
      const stroke: Shape = {
        id: ++lastIdRef.current,
        type: tool,
        color,
        ...getStrokeGeometry(points),
      };
      addShape(stroke);
      startDrag(event, { type: "stroke", shape: stroke, points });
      return;
    }
    const shape: Shape = {
      id: ++lastIdRef.current,
      type: tool,
      color,
      start: point,
      end: point,
    };
    addShape(shape);
    startDrag(event, {
      type: "resize",
      shape,
      handle: END_HANDLE,
      isNew: true,
    });
  }

  /** Selects the pressed shape and starts to move it. */
  function handleShapePointerDown(event: PointerEvent, shape: Shape) {
    if (event.button !== 0 || tool !== "select") {
      return;
    }
    setSelectedId(shape.id);
    startDrag(event, { type: "move", shape, from: getPoint(event) });
  }

  /** Returns the shape changed by the pointer action in progress. */
  function applyDrag(drag: Drag, event: PointerEvent): Shape {
    const point = getPoint(event);
    if (drag.type === "stroke") {
      drag.points.push(point);
      return { ...drag.shape, ...getStrokeGeometry(drag.points) };
    }
    if (drag.type === "move") {
      const { shape, from } = drag;
      return moveShape(shape, point.x - from.x, point.y - from.y);
    }
    return resizeShape(drag.shape, drag.handle, point, event.shiftKey);
  }

  function handlePointerMove(event: PointerEvent) {
    if (dragRef.current) {
      updateShape(applyDrag(dragRef.current, event));
    }
  }

  /**
   * Finishes the pointer action.
   *
   * - removes a new shape that is too small
   * - after a freehand stroke — clears the selection and keeps the pen active
   * - after another new shape — activates the selection tool
   */
  function handlePointerUp(event: PointerEvent) {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag || drag.type === "move") {
      return;
    }
    if (drag.type === "resize" && !drag.isNew) {
      return;
    }
    if (isTooSmall(applyDrag(drag, event))) {
      removeShape(drag.shape.id);
    } else if (drag.type === "stroke") {
      setSelectedId(null);
    } else {
      setTool("select");
    }
  }

  /** Opens the text field at the clicked point if the text tool is active. */
  function handleClick(event: MouseEvent) {
    if (tool !== "text") {
      return;
    }
    setSelectedId(null);
    setText("");
    setTextDraft(getPoint(event));
  }

  /**
   * Finishes the text input.
   *
   * - adds the text as a new shape if it is not blank
   * - closes the text field
   * - activates the selection tool
   */
  function commitText(start: Point) {
    if (text.trim()) {
      const { width, height } = measureText(text);
      addShape({
        id: ++lastIdRef.current,
        type: "text",
        text,
        color,
        start,
        end: { x: start.x + width, y: start.y + height },
      });
    }
    setTextDraft(null);
    setTool("select");
  }

  /** Activates a tool and clears the selection. */
  function handleToolChange(value: Tool) {
    setTool(value);
    setSelectedId(null);
  }

  /** Sets the active color and applies it to the selected shape. */
  function handleColorChange(value: string) {
    setColor(value);
    if (selected) {
      updateShape({ ...selected, color: value });
    }
  }

  /** Clears the selection and downloads the page with the drawing. */
  async function handleSave() {
    flushSync(() => setSelectedId(null));
    await downloadPage(svgRef.current!.closest("header")!.parentElement!);
  }

  return (
    <>
      <Toolbar
        tool={tool}
        color={color}
        labels={labels}
        onToolChange={handleToolChange}
        onColorChange={handleColorChange}
        onSave={handleSave}
      />
      <svg
        ref={svgRef}
        aria-label={labels.layer}
        className={`absolute inset-0 z-10 size-full select-none ${tool === "select" ? "pointer-events-none" : "cursor-crosshair touch-none"}`}
        onPointerDown={handleScenePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClick={handleClick}
      >
        {shapes.map((shape) => (
          <g
            key={shape.id}
            className={
              tool === "select"
                ? "pointer-events-auto cursor-move touch-none"
                : undefined
            }
            onPointerDown={(event) => handleShapePointerDown(event, shape)}
          >
            <ShapeView shape={shape} />
          </g>
        ))}
        {selected && tool === "select" && (
          <g
            className="pointer-events-auto touch-none fill-orange-50 stroke-neutral-950"
            strokeWidth={1.5}
          >
            {!isLinear(selected) && (
              <rect
                {...getBox(selected)}
                pointerEvents="none"
                className="fill-none"
              />
            )}
            {getHandles(selected).map((handle) => {
              const { x, y } = getHandlePoint(selected, handle);
              return (
                <circle
                  key={`${handle.x}-${handle.y}`}
                  cx={x}
                  cy={y}
                  r={HANDLE_RADIUS}
                  className="cursor-pointer"
                  onPointerDown={(event) =>
                    startDrag(event, {
                      type: "resize",
                      shape: selected,
                      handle,
                      isNew: false,
                    })
                  }
                />
              );
            })}
          </g>
        )}
      </svg>
      {textDraft && (
        <textarea
          autoFocus
          aria-label={labels.tools.text}
          value={text}
          rows={text.split("\n").length}
          onChange={(event) => setText(event.target.value)}
          onBlur={() => commitText(textDraft)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.currentTarget.blur();
            }
          }}
          className="absolute z-20 resize-none overflow-hidden whitespace-pre outline-none"
          style={{
            left: textDraft.x,
            top: textDraft.y,
            width: measureText(text).width + FONT_SIZE,
            color,
            fontSize: FONT_SIZE,
            lineHeight: LINE_HEIGHT,
          }}
        />
      )}
    </>
  );
}
