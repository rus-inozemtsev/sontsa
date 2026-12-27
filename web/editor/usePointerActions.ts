/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Selection
 */
import {
  type MouseEvent,
  type PointerEvent,
  type RefObject,
  useRef,
  useState,
} from "react";
import { clampPoint, getUncropped } from "@/editor/crop";
import { type Drag, dragFrame, dragShape } from "@/editor/drag";
import { getStrokeGeometry } from "@/editor/paths";
import {
  type ArrowShape,
  END_HANDLE,
  getBox,
  type Handle,
  isEditable,
  isTooSmall,
  type Point,
  type Shape,
  STROKE_WIDTH,
  type Tool,
} from "@/editor/shapes";
import { finishTextInput } from "@/editor/textInput";
import type { useCrop } from "@/editor/useCrop";
import { useShiftKey } from "@/editor/useShiftKey";
import type { ShapeStore } from "@/editor/useShapes";
import type { useTextTool } from "@/editor/useTextTool";
import type { useView } from "@/editor/useView";
import { toScene } from "@/editor/view";

/** Smallest side on the screen of a new arrow that is started on another arrow. */
const MIN_SIZE_ON_ARROW = 10;

type PointerActionsOptions = {
  svgRef: RefObject<SVGSVGElement | null>;
  store: ShapeStore;
  crop: Pick<ReturnType<typeof useCrop>, "cropDraft" | "setCropDraft">;
  text: Pick<ReturnType<typeof useTextTool>, "editText" | "addText">;
  canvas: Pick<
    ReturnType<typeof useView>,
    "view" | "setView" | "isSpaceHeld" | "toCanvas"
  >;
  tool: Tool;
  color: string;
  selected: Shape | undefined;
  /** Runs when a press on the canvas ends the selection of the whole scene. */
  onSceneDeselect: () => void;
};

/**
 * Handles the pointer on the canvas.
 *
 * - draws a new shape with the active tool
 * - selects, moves and resizes the shapes
 * - changes the crop frame
 * - moves the visible part of the scene while the Space key is held
 * - adds and edits the texts
 */
export function usePointerActions({
  svgRef,
  store,
  crop: { cropDraft, setCropDraft },
  text: { editText, addText },
  canvas: { view, setView, isSpaceHeld, toCanvas },
  tool,
  color,
  selected,
  onSceneDeselect,
}: PointerActionsOptions) {
  const { createId, addShape, updateShape, removeShape, setSelectedId } = store;
  const dragRef = useRef<Drag | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  /** Last point of the pointer action in scene coordinates. It is empty until the pointer moves. */
  const lastPointRef = useRef<Point | null>(null);

  /** Arrow on which the last press was made with the arrow tool. */
  const pressedArrowRef = useRef<ArrowShape | null>(null);

  /** Tells whether the pointer adds or edits a text. */
  const isTyping = tool === "text" && !cropDraft && !isSpaceHeld;

  /** Converts the pointer position to scene coordinates. */
  function getPoint(event: MouseEvent) {
    return toScene(view, toCanvas(event));
  }

  /** Starts a pointer action and directs all pointer events to the scene. */
  function startDrag(event: PointerEvent, drag: Drag) {
    event.stopPropagation();
    svgRef.current!.setPointerCapture(event.pointerId);
    dragRef.current = drag;
    lastPointRef.current = null;
    setIsDragging(true);
  }

  /** Forgets the pointer action in progress. */
  function cancelDrag() {
    dragRef.current = null;
    setIsDragging(false);
  }

  /**
   * Cancels the pointer action in progress and restores what it changed.
   *
   * - new shape — removes it
   * - moved or resized shape, and the crop frame — returns the state at the start
   */
  function revertDrag() {
    const drag = dragRef.current;
    cancelDrag();
    if (!drag || drag.type === "pan") {
      return;
    }
    if (drag.type === "crop" || drag.type === "crop-move") {
      if (cropDraft) {
        const frame = drag.type === "crop" ? drag.previous : drag.shape;
        setCropDraft({ ...cropDraft, frame });
      }
    } else if (
      drag.type === "stroke" ||
      (drag.type === "resize" && drag.isNew)
    ) {
      removeShape(drag.shape.id);
    } else {
      updateShape(drag.shape);
    }
  }

  /** Tells whether a pointer action is in progress. With an id, tells whether it changes this shape. */
  function isDragged(id?: number) {
    const drag = dragRef.current;
    if (id === undefined || !drag) {
      return drag !== null;
    }
    return "shape" in drag && drag.shape.id === id;
  }

  /**
   * Handles a press on the canvas before its shapes do.
   *
   * - clears the text selection of the page and forgets the arrow of the previous press
   * - second finger — cancels the action of the first one
   * - Space key is held — starts to move the scene
   * - otherwise — ends the selection of the whole scene
   */
  function handlePointerDownCapture(event: PointerEvent) {
    getSelection()?.removeAllRanges();
    pressedArrowRef.current = null;
    if (!event.isPrimary) {
      event.stopPropagation();
      revertDrag();
      return;
    }
    if (event.button !== 0) {
      return;
    }
    if (isSpaceHeld) {
      startDrag(event, { type: "pan", view, from: toCanvas(event) });
    } else {
      onSceneDeselect();
    }
  }

  /** Starts to change the crop frame with a handle. */
  function startCropDrag(event: PointerEvent, frame: Shape, handle: Handle) {
    startDrag(event, {
      type: "crop",
      shape: frame,
      handle,
      previous: cropDraft!.frame,
    });
  }

  /** Starts to move the crop frame. */
  function handleFramePointerDown(event: PointerEvent, frame: Shape) {
    if (event.button === 0) {
      startDrag(event, {
        type: "crop-move",
        shape: frame,
        from: getPoint(event),
      });
    }
  }

  /**
   * Starts to draw a shape of the active tool.
   *
   * - finishes the text input
   * - adds the shape at the pressed point
   * - starts the drag that changes it
   */
  function startShape(
    event: PointerEvent,
    type: Exclude<Tool, "select" | "text">,
  ) {
    finishTextInput();
    const point = getPoint(event);
    const style = {
      id: createId(),
      color,
      strokeWidth: STROKE_WIDTH / view.zoom,
    };
    if (type === "pen") {
      const points = [point];
      const shape: Shape = { ...style, type, ...getStrokeGeometry(points) };
      addShape(shape);
      startDrag(event, { type: "stroke", shape, points });
      return;
    }
    const shape: Shape = { ...style, type, start: point, end: point };
    addShape(shape);
    startDrag(event, {
      type: "resize",
      shape,
      handle: END_HANDLE,
      isNew: true,
    });
  }

  /**
   * Handles a press on the scene.
   *
   * - crop in progress — starts a new crop frame
   * - selection tool — clears the selection
   * - drawing tool — starts a new shape
   */
  function handleScenePointerDown(event: PointerEvent) {
    if (event.button !== 0) {
      return;
    }
    if (cropDraft) {
      const start = clampPoint(
        getPoint(event),
        getBox(getUncropped(cropDraft.image)),
      );
      const frame = { ...cropDraft.frame, start, end: start };
      startCropDrag(event, frame, END_HANDLE);
      return;
    }
    if (tool === "select") {
      setSelectedId(null);
    } else if (tool !== "text") {
      startShape(event, tool);
    }
  }

  /**
   * Handles a press on a shape.
   *
   * - arrow tool — remembers the pressed arrow and lets the scene start a new one
   * - selection tool — finishes the text input, selects the shape and starts to move it
   */
  function handleShapePointerDown(event: PointerEvent, shape: Shape) {
    if (event.button !== 0 || cropDraft) {
      return;
    }
    if (tool === "arrow" && shape.type === "arrow") {
      pressedArrowRef.current = shape;
    }
    if (tool !== "select") {
      return;
    }
    finishTextInput();
    setSelectedId(shape.id);
    startDrag(event, { type: "move", shape, from: getPoint(event) });
  }

  /** Starts to resize a shape with a handle. */
  function handleResizePointerDown(
    event: PointerEvent,
    shape: Shape,
    handle: Handle,
  ) {
    startDrag(event, { type: "resize", shape, handle, isNew: false });
  }

  /** Continues the pointer action. */
  function handlePointerMove(event: PointerEvent) {
    const drag = dragRef.current;
    if (!drag) {
      return;
    }
    if (drag.type === "pan") {
      const { x, y } = toCanvas(event);
      setView({
        ...view,
        x: drag.view.x + x - drag.from.x,
        y: drag.view.y + y - drag.from.y,
      });
    } else if (drag.type === "crop" || drag.type === "crop-move") {
      if (cropDraft) {
        const frame = dragFrame(drag, cropDraft, getPoint(event));
        setCropDraft({ ...cropDraft, frame });
      }
    } else {
      const point = getPoint(event);
      lastPointRef.current = point;
      updateShape(dragShape(drag, point, event.shiftKey));
    }
  }

  useShiftKey((isPressed) => {
    const drag = dragRef.current;
    if (drag?.type === "resize" && lastPointRef.current) {
      updateShape(dragShape(drag, lastPointRef.current, isPressed));
    }
  });

  /**
   * Finishes the pointer action.
   *
   * - removes a new shape that is too small
   * - restores the previous crop frame if the new one is too small
   */
  function handlePointerUp(event: PointerEvent) {
    const drag = dragRef.current;
    cancelDrag();
    if (drag?.type === "crop") {
      if (
        cropDraft &&
        isTooSmall(dragFrame(drag, cropDraft, getPoint(event)), view.zoom)
      ) {
        setCropDraft({ ...cropDraft, frame: drag.previous });
      }
      return;
    }
    const isNew =
      drag?.type === "stroke" || (drag?.type === "resize" && drag.isNew);
    const minSize = pressedArrowRef.current ? MIN_SIZE_ON_ARROW : undefined;
    if (
      isNew &&
      isTooSmall(
        dragShape(drag, getPoint(event), event.shiftKey),
        view.zoom,
        minSize,
      )
    ) {
      removeShape(drag.shape.id);
    }
  }

  /** Opens an empty text field at the clicked point if the text tool is active. */
  function handleClick(event: MouseEvent) {
    if (isTyping) {
      addText(getPoint(event));
    }
  }

  /** Edits the clicked text if the text tool is active. */
  function handleShapeClick(event: MouseEvent, shape: Shape) {
    if (isTyping && shape.type === "text") {
      event.stopPropagation();
      editText(shape);
    }
  }

  /** Edits the selected text, or the label of the arrow that is selected or pressed with the arrow tool. */
  function handleDoubleClick() {
    const shape = selected ?? pressedArrowRef.current;
    if (shape && isEditable(shape)) {
      editText(shape);
    }
  }

  return {
    isDragging,
    isDragged,
    cancelDrag,
    handlers: {
      onSceneCapture: handlePointerDownCapture,
      onSceneDown: handleScenePointerDown,
      onShapeDown: handleShapePointerDown,
      onResizeDown: handleResizePointerDown,
      onFrameDown: handleFramePointerDown,
      onFrameResizeDown: startCropDrag,
      onMove: handlePointerMove,
      onUp: handlePointerUp,
      onClick: handleClick,
      onShapeClick: handleShapeClick,
      onDoubleClick: handleDoubleClick,
    },
  };
}

/** Handlers of the pointer events on the canvas. */
export type PointerHandlers = ReturnType<typeof usePointerActions>["handlers"];
