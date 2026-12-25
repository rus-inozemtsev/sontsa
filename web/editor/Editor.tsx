/**
 * @see https://react.dev/reference/react/useEffectEvent
 */
import { useEffect, useEffectEvent, useRef } from "react";
import { Button } from "@/editor/components/ui/button";
import { CropBar } from "@/editor/CropBar";
import { EditorCanvas } from "@/editor/EditorCanvas";
import { getHost } from "@/editor/host";
import { copyPicture, savePicture, shareScene } from "@/editor/output";
import { SidebarToggle } from "@/editor/SidebarToggle";
import { SnapshotPanel } from "@/editor/SnapshotPanel";
import { Toolbar } from "@/editor/Toolbar";
import { TouchActions } from "@/editor/TouchActions";
import { useTranslator } from "@/editor/translator";
import { useChatVisibility } from "@/editor/useChatVisibility";
import { useEditor } from "@/editor/useEditor";
import { useSidebar } from "@/editor/useSidebar";

/** Styles of the panel with a frame. */
const PANEL_CLASS = "isolate overflow-hidden rounded-panel border bg-panel";

/**
 * Renders the editor for a computer.
 *
 * - shows the list of the pictures, the toolbar, the canvas and the chat
 * - shows the whole picture again when the chat appears or disappears, except during a change of the shapes
 * - shows the scale and the buttons of the crop over the canvas
 */
export function Editor() {
  const { t } = useTranslator();
  const { components, hasOuterToolbar } = getHost();
  const { Chat, ChatToggle, EmptyCanvas } = components;
  const canvasRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const copyButtonRef = useRef<HTMLButtonElement>(null);
  const sidebar = useSidebar();
  const chatPanel = useChatVisibility();
  const editor = useEditor({
    canvasRef,
    svgRef,
    copyButtonRef,
    onChoose: sidebar.closeOverlay,
  });
  const { shapes, scene, view, crop, pictures, chat, history } = editor;
  const { cropDraft } = crop;
  const isChatShown = chatPanel.isAvailable && chatPanel.isOpen;
  const shownChatRef = useRef(isChatShown);

  const showAll = useEffectEvent(() => {
    if (!editor.isChanging) {
      editor.canvas.showAll();
    }
  });

  useEffect(() => {
    if (shownChatRef.current !== isChatShown) {
      shownChatRef.current = isChatShown;
      showAll();
    }
  }, [isChatShown]);

  return (
    <div className="relative flex h-full">
      <SnapshotPanel
        isWide={sidebar.isWide}
        canCreate={editor.canCreate}
        onToggle={sidebar.toggle}
        onCreate={editor.createPicture}
        onOpen={pictures.openSnapshot}
        onAdd={pictures.addSnapshot}
        onDelete={pictures.closeDeleted}
      />
      <main
        className={`@container mr-2 mb-2 flex min-w-0 flex-1 flex-col ${hasOuterToolbar ? "" : `mt-2 ${PANEL_CLASS}`}`}
      >
        <Toolbar
          copyButtonRef={copyButtonRef}
          tool={editor.tool}
          color={editor.color}
          canCreate={editor.canCreate}
          canExport={shapes.length > 0}
          canCrop={crop.canCrop}
          isCropping={cropDraft !== null}
          onCreate={editor.createPicture}
          onToolChange={editor.changeTool}
          onColorChange={editor.changeColor}
          onCrop={crop.toggleCrop}
          onSave={() => savePicture(shapes)}
          onCopy={() => copyPicture(shapes)}
          onShare={(app) => shareScene(scene, shapes, app)}
          start={
            <SidebarToggle isWide={sidebar.isWide} onToggle={sidebar.toggle} />
          }
          end={
            ChatToggle &&
            chatPanel.isAvailable && (
              <ChatToggle
                isOpen={chatPanel.isOpen}
                onToggle={chatPanel.toggle}
              />
            )
          }
        />
        <div
          className={`relative flex min-h-0 flex-1 ${hasOuterToolbar ? PANEL_CLASS : ""}`}
        >
          <EditorCanvas
            canvasRef={canvasRef}
            svgRef={svgRef}
            editor={editor}
            hint={<EmptyCanvas />}
          >
            {cropDraft && (
              <CropBar
                onReset={() => crop.resetCrop(cropDraft)}
                onCancel={() => crop.setCropDraft(null)}
                onApply={() => crop.applyCrop(cropDraft)}
              />
            )}
            <div
              className={`absolute bottom-4 left-4 flex gap-2 ${cropDraft ? "max-lg:hidden" : ""}`}
            >
              <Button
                variant="secondary"
                title={t(
                  view.zoom === 1
                    ? "Show the whole picture"
                    : "Show the actual size",
                )}
                className="tabular-nums"
                onClick={editor.canvas.toggleSize}
              >
                {Math.round(view.zoom * 100)}%
              </Button>
              <TouchActions
                canUndo={history.canUndo && !editor.isChanging}
                canRedo={history.canRedo && !editor.isChanging}
                canDelete={
                  editor.selected !== undefined && !editor.text.textDraft
                }
                onUndo={history.undoChange}
                onRedo={history.redoChange}
                onDelete={editor.removeSelected}
              />
            </div>
          </EditorCanvas>
          {Chat && (
            <Chat
              isOpen={chatPanel.isOpen}
              onAvailabilityChange={chatPanel.setIsAvailable}
              onOpen={chatPanel.open}
              shapes={shapes}
              getCanvas={chat.getCanvas}
              actions={chat.actions}
            />
          )}
        </div>
      </main>
    </div>
  );
}
