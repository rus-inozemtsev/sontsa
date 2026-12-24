/**
 * @see https://react.dev/reference/react/hooks
 */
import { useRef } from "react";
import { EditorCanvas } from "@/editor/EditorCanvas";
import { ControlRow } from "@/editor/mobile/ControlRow";
import { CropActions } from "@/editor/mobile/CropActions";
import { MobileHeader } from "@/editor/mobile/MobileHeader";
import { PicturesScreen } from "@/editor/mobile/PicturesScreen";
import { StartHint } from "@/editor/mobile/StartHint";
import { ToolBar } from "@/editor/mobile/ToolBar";
import { useScreen } from "@/editor/mobile/useScreen";
import { useEditor } from "@/editor/useEditor";
import { useSnapshotActions } from "@/editor/useSnapshotActions";

/**
 * Renders the editor for phones.
 *
 * - empty canvas — shows the buttons that add an image and keeps the place of the tools
 * - picture on the canvas — shows the actions at the top and the tools at the bottom
 * - crop in progress — shows its actions instead of the tools
 * - text input — hides the tools
 * - shows the list of the pictures over the whole screen and disables the editor below it
 */
export function MobileEditor() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const copyButtonRef = useRef<HTMLButtonElement>(null);
  const list = useScreen();
  const editor = useEditor({
    canvasRef,
    svgRef,
    copyButtonRef,
    onChoose: list.close,
  });
  const { crop, history, text, canCreate, pictures } = editor;
  const { cropDraft } = crop;
  const actions = useSnapshotActions({
    canCreate,
    onOpen: pictures.openSnapshot,
    onDelete: pictures.closeDeleted,
  });

  /** Tells whether there is nothing to edit and nothing to return. */
  const isEmpty = !canCreate && !history.canUndo && !history.canRedo;

  return (
    <div className="flex h-full flex-col">
      <div inert={list.isOpen} className="flex min-h-0 flex-1 flex-col">
        <MobileHeader
          copyButtonRef={copyButtonRef}
          editor={editor}
          isEmpty={isEmpty}
          onListOpen={list.open}
        />
        <main className="flex min-h-0 flex-1 flex-col bg-canvas">
          <EditorCanvas
            canvasRef={canvasRef}
            svgRef={svgRef}
            editor={editor}
            hint={<StartHint />}
          />
          {!cropDraft && (
            <div className={isEmpty ? "invisible" : "bg-background"}>
              <ControlRow editor={editor} />
              {!text.textDraft && (
                <ToolBar
                  tool={editor.tool}
                  canCrop={crop.canCrop}
                  onToolChange={editor.changeTool}
                  onCrop={crop.toggleCrop}
                />
              )}
            </div>
          )}
          {cropDraft && (
            <CropActions
              onReset={() => crop.resetCrop(cropDraft)}
              onCancel={() => crop.setCropDraft(null)}
              onApply={() => crop.applyCrop(cropDraft)}
            />
          )}
        </main>
      </div>
      {list.isOpen && (
        <PicturesScreen
          actions={actions}
          canCreate={canCreate}
          onCreate={editor.createPicture}
          onOpen={pictures.openSnapshot}
          onClose={list.close}
        />
      )}
    </div>
  );
}
