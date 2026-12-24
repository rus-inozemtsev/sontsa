/**
 * @see https://react.dev/reference/react/hooks
 */
import { useRef, useState } from "react";
import { DEFAULT_COLOR } from "@/editor/colors";
import { Button } from "@/editor/components/ui/button";
import { CropBar } from "@/editor/CropBar";
import { getHost } from "@/editor/host";
import { copyPicture, savePicture, shareScene } from "@/editor/output";
import { SceneView } from "@/editor/SceneView";
import { SnapshotPanel } from "@/editor/SnapshotPanel";
import { getBounds, type Tool } from "@/editor/shapes";
import { TextField } from "@/editor/TextField";
import { Toolbar } from "@/editor/Toolbar";
import { TouchActions } from "@/editor/TouchActions";
import { useCanvasChat } from "@/editor/useCanvasChat";
import { useCanvasKeys } from "@/editor/useCanvasKeys";
import { useCrop } from "@/editor/useCrop";
import { useHistory } from "@/editor/useHistory";
import { useLayerKeys } from "@/editor/useLayerKeys";
import { usePictureKeys } from "@/editor/usePictureKeys";
import { usePictures } from "@/editor/usePictures";
import { usePointerActions } from "@/editor/usePointerActions";
import { useSceneSelection } from "@/editor/useSceneSelection";
import { useShapes } from "@/editor/useShapes";
import { useSidebar } from "@/editor/useSidebar";
import { useTextTool } from "@/editor/useTextTool";
import { useView } from "@/editor/useView";
import { useTranslator } from "@/editor/translator";

/**
 * Renders a full-window editor of shapes, texts and images.
 *
 * - connects the pictures, the pointer, the keyboard, the history and the chat to the shapes of the canvas
 * - shows the list of the pictures, the toolbar, the canvas and the chat
 * - shows a hint while there are no shapes and no text is being typed
 */
export function Editor() {
  const { t } = useTranslator();
  const { Chat, EmptyCanvas } = getHost().components;
  const canvasRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const copyButtonRef = useRef<HTMLButtonElement>(null);
  const [tool, setTool] = useState<Tool>("select");
  const [color, setColor] = useState(DEFAULT_COLOR);
  const sidebar = useSidebar();
  const store = useShapes();
  const { shapes, selectedId, setSelectedId, updateShape } = store;
  const canvas = useView(canvasRef, () =>
    shapes.length > 0 ? getBounds(shapes) : null,
  );
  const { view, isSpaceHeld } = canvas;
  const crop = useCrop(store);
  const { cropDraft, setCropDraft } = crop;
  const text = useTextTool(store, { color, setColor, zoom: view.zoom });
  const { textDraft, setTextDraft } = text;

  /** Tells whether the pointer selects shapes. */
  const isSelecting = tool === "select" && !cropDraft;

  const selected = isSelecting
    ? shapes.find((shape) => shape.id === selectedId)
    : undefined;

  /** Tells whether the canvas has anything that a new picture would replace. */
  const canCreate = shapes.length > 0 || textDraft !== null;

  const { isSceneSelected, deselectScene } = useSceneSelection(
    store,
    textDraft !== null || cropDraft !== null,
    copyButtonRef,
  );
  const pointer = usePointerActions({
    svgRef,
    store,
    crop,
    text,
    canvas,
    tool,
    color,
    selected,
    onSceneDeselect: deselectScene,
  });
  const { isNudging, endNudge } = useCanvasKeys({
    store,
    crop,
    text,
    canvas,
    tool,
    setTool,
    color,
    selected,
    isDragged: pointer.isDragged,
    onSceneDeselect: deselectScene,
  });
  const chat = useCanvasChat(
    store,
    (id) =>
      textDraft?.id === id ||
      cropDraft?.image.id === id ||
      pointer.isDragged(id),
  );

  /** Tells whether a change of the shapes is not finished yet. */
  const isChanging =
    pointer.isDragging || isNudging || textDraft !== null || cropDraft !== null;

  /** Cancels all actions in progress. */
  function reset() {
    pointer.cancelDrag();
    endNudge();
    setTextDraft(null);
    setCropDraft(null);
    deselectScene();
    chat.forgetPicture();
  }

  const pictures = usePictures({
    canvasRef,
    store,
    canvas,
    isChanging,
    onReset: reset,
    onLayerAdd: () => setCropDraft(null),
    onChoose: sidebar.closeOverlay,
  });
  const { scene, openSnapshot } = pictures;

  /** Starts an empty scene and closes the list if it covers the canvas. */
  function createPicture() {
    pictures.startNewScene();
    sidebar.closeOverlay();
  }

  usePictureKeys({ canCreate, onCreate: createPicture, onOpen: openSnapshot });
  const history = useHistory(
    scene,
    shapes,
    isChanging,
    chat.takeTurn,
    store.setShapes,
  );
  useLayerKeys(textDraft ? undefined : selected?.id, store);

  /** Activates a tool, clears the selection and cancels the crop. */
  function handleToolChange(value: Tool) {
    setTool(value);
    setCropDraft(null);
    setSelectedId(null);
    deselectScene();
  }

  /** Sets the active color and applies it to the selected shape. */
  function handleColorChange(value: string) {
    setColor(value);
    if (selected) {
      updateShape({ ...selected, color: value });
    }
  }

  return (
    <div className="group/editor relative flex h-full handheld:flex-col-reverse">
      <SnapshotPanel
        isWide={sidebar.isWide}
        canCreate={canCreate}
        onToggle={sidebar.toggle}
        onCreate={createPicture}
        onOpen={openSnapshot}
        onAdd={pictures.addSnapshot}
        onDelete={pictures.closeDeleted}
      />
      <main className="@container my-2 mr-2 flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-panel border bg-panel handheld:mb-0 handheld:ml-2">
        <Toolbar
          copyButtonRef={copyButtonRef}
          tool={tool}
          color={color}
          canExport={shapes.length > 0}
          canCrop={crop.canCrop}
          isCropping={cropDraft !== null}
          onToolChange={handleToolChange}
          onColorChange={handleColorChange}
          onCrop={crop.toggleCrop}
          onSave={() => savePicture(shapes)}
          onCopy={() => copyPicture(shapes)}
          onShare={(app) => shareScene(scene, shapes, app)}
        />
        <div className="relative flex min-h-0 flex-1">
          <div
            ref={canvasRef}
            className="relative min-w-0 flex-1 overflow-hidden bg-canvas"
            data-canvas
          >
            <SceneView
              svgRef={svgRef}
              shapes={shapes}
              selected={selected}
              editedId={textDraft?.id}
              cropDraft={cropDraft}
              view={view}
              isSelecting={isSelecting}
              isSceneSelected={isSceneSelected}
              isSpaceHeld={isSpaceHeld}
              handlers={pointer.handlers}
            />
            {shapes.length === 0 && !textDraft && <EmptyCanvas />}
            {textDraft && (
              <TextField
                key={textDraft.id}
                draft={textDraft}
                view={view}
                color={color}
                onCommit={(value) => text.commitText(textDraft, value)}
              />
            )}
            {cropDraft && (
              <CropBar
                onReset={() => crop.resetCrop(cropDraft)}
                onCancel={() => setCropDraft(null)}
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
                onClick={canvas.toggleSize}
              >
                {Math.round(view.zoom * 100)}%
              </Button>
              <TouchActions
                canUndo={history.canUndo && !isChanging}
                canRedo={history.canRedo && !isChanging}
                canDelete={selected !== undefined && !textDraft}
                onUndo={history.undoChange}
                onRedo={history.redoChange}
                onDelete={() => selected && store.removeShape(selected.id)}
              />
            </div>
          </div>
          {Chat && (
            <Chat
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
