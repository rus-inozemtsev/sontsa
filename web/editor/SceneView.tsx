/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events
 * @see https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/transform
 */
import type { RefObject } from "react";
import { type CropDraft, getUncropped } from "@/editor/crop";
import { CropOverlay } from "@/editor/CropOverlay";
import { OUTLINE_WIDTH, ShapeFrame } from "@/editor/ShapeFrame";
import { ShapeView } from "@/editor/ShapeView";
import { getBounds, type Shape } from "@/editor/shapes";
import type { TextDraft } from "@/editor/TextField";
import type { PointerHandlers } from "@/editor/usePointerActions";
import type { View } from "@/editor/view";
import { useTranslator } from "@/editor/translator";

type SceneViewProps = {
  svgRef: RefObject<SVGSVGElement | null>;
  shapes: Shape[];
  selected: Shape | undefined;
  /** Text or arrow label that is being edited in the text field. */
  textDraft: TextDraft | null;
  color: string;
  cropDraft: CropDraft | null;
  view: View;
  isSelecting: boolean;
  isSceneSelected: boolean;
  isSpaceHeld: boolean;
  handlers: PointerHandlers;
};

/**
 * Renders the shapes of the scene and passes the pointer events to the handlers.
 *
 * - hides the text that is being edited
 * - shows the arrow whose label is being edited with the typed text and the active color
 * - shows the whole image that is being cropped with the crop frame
 * - shows the frame of the selected shape or of the whole scene
 */
export function SceneView({
  svgRef,
  shapes,
  selected,
  textDraft,
  color,
  cropDraft,
  view,
  isSelecting,
  isSceneSelected,
  isSpaceHeld,
  handlers,
}: SceneViewProps) {
  const { t } = useTranslator();
  const visibleShapes = shapes
    .filter((shape) => shape.id !== textDraft?.id || shape.type === "arrow")
    .map((shape) => {
      if (shape.type === "arrow" && shape.id === textDraft?.id) {
        return { ...shape, color, label: textDraft.text };
      }
      return shape.id === cropDraft?.image.id
        ? getUncropped(cropDraft.image)
        : shape;
    });

  let cursor = isSelecting ? "" : "cursor-crosshair";
  if (isSpaceHeld) {
    cursor = "cursor-grab active:cursor-grabbing";
  }

  return (
    <svg
      ref={svgRef}
      aria-label={t("Editor")}
      className={`size-full touch-none will-change-transform select-none ${cursor}`}
      onPointerDownCapture={handlers.onSceneCapture}
      onPointerDown={handlers.onSceneDown}
      onPointerMove={handlers.onMove}
      onPointerUp={handlers.onUp}
      onPointerCancel={handlers.onUp}
      onClick={handlers.onClick}
      onDoubleClick={handlers.onDoubleClick}
      onDragStart={(event) => event.preventDefault()}
    >
      <g transform={`translate(${view.x} ${view.y}) scale(${view.zoom})`}>
        {visibleShapes.map((shape) => (
          <g
            key={shape.id}
            className={isSelecting && !isSpaceHeld ? "cursor-move" : undefined}
            pointerEvents={shape.id === textDraft?.id ? "none" : undefined}
            onPointerDown={(event) => handlers.onShapeDown(event, shape)}
            onClick={(event) => handlers.onShapeClick(event, shape)}
          >
            <ShapeView shape={shape} isEdited={shape.id === textDraft?.id} />
          </g>
        ))}
        {selected && (
          <ShapeFrame
            shape={selected}
            zoom={view.zoom}
            onHandlePointerDown={(event, handle) =>
              handlers.onResizeDown(event, selected, handle)
            }
          />
        )}
        {isSceneSelected && (
          <rect
            {...getBounds(shapes)}
            pointerEvents="none"
            className="fill-blue-500/10 stroke-blue-500"
            strokeWidth={OUTLINE_WIDTH / view.zoom}
          />
        )}
        {cropDraft && (
          <CropOverlay
            draft={cropDraft}
            zoom={view.zoom}
            isSpaceHeld={isSpaceHeld}
            onFramePointerDown={(event) =>
              handlers.onFrameDown(event, cropDraft.frame)
            }
            onHandlePointerDown={(event, handle) =>
              handlers.onFrameResizeDown(event, cropDraft.frame, handle)
            }
          />
        )}
      </g>
    </svg>
  );
}
