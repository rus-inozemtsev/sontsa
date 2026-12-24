import type { ReactNode, RefObject } from "react";
import { SceneView } from "@/editor/SceneView";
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
 * - shows the shapes and the field of the text being typed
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
        editedId={textDraft?.id}
        cropDraft={editor.crop.cropDraft}
        view={view}
        isSelecting={editor.isSelecting}
        isSceneSelected={editor.isSceneSelected}
        isSpaceHeld={editor.isSpaceHeld}
        handlers={editor.handlers}
      />
      {shapes.length === 0 && !textDraft && hint}
      {textDraft && (
        <TextField
          key={textDraft.id}
          draft={textDraft}
          view={view}
          color={color}
          onCommit={(value) => text.commitText(textDraft, value)}
        />
      )}
      {children}
    </div>
  );
}
