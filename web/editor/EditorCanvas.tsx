import type { ReactNode, RefObject } from "react";
import { LabelField } from "@/editor/LabelField";
import { SceneView } from "@/editor/SceneView";
import type { ArrowShape } from "@/editor/shapes";
import { TextField } from "@/editor/TextField";
import type { EditorState } from "@/editor/useEditor";

type EditorCanvasProps = {
  canvasRef: RefObject<HTMLDivElement | null>;
  svgRef: RefObject<SVGSVGElement | null>;
  editor: EditorState;
  /** Content of the empty canvas. */
  hint: ReactNode;
  /** Controls over the canvas. */
  children?: ReactNode;
};

/**
 * Renders the canvas.
 *
 * - shows the shapes and the field of the text or the arrow label being typed
 * - shows the hint while there are no shapes and no text is being typed
 * - shows the controls over the shapes
 */
export function EditorCanvas({
  canvasRef,
  svgRef,
  editor,
  hint,
  children,
}: EditorCanvasProps) {
  const { shapes, view, color, text } = editor;
  const { textDraft } = text;
  const labelledArrow = shapes.find(
    (shape): shape is ArrowShape =>
      shape.type === "arrow" && shape.id === textDraft?.id,
  );
  return (
    <div
      ref={canvasRef}
      className="relative min-w-0 flex-1 overflow-hidden bg-canvas"
      data-canvas
    >
      <SceneView
        svgRef={svgRef}
        shapes={shapes}
        selected={editor.selected}
        textDraft={textDraft}
        color={color}
        cropDraft={editor.crop.cropDraft}
        view={view}
        isSelecting={editor.isSelecting}
        isSceneSelected={editor.isSceneSelected}
        isSpaceHeld={editor.isSpaceHeld}
        handlers={editor.handlers}
      />
      {shapes.length === 0 && !textDraft && hint}
      {textDraft?.type === "text" && (
        <TextField
          key={textDraft.id}
          draft={textDraft}
          view={view}
          color={color}
          onChange={text.changeText}
          onCommit={text.commitText}
        />
      )}
      {labelledArrow && textDraft && (
        <LabelField
          key={textDraft.id}
          arrow={labelledArrow}
          draft={textDraft}
          view={view}
          color={color}
          onChange={text.changeText}
          onCommit={text.commitText}
        />
      )}
      {children}
    </div>
  );
}
