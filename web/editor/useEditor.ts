/**
 * @see https://react.dev/reference/react/hooks
 */
import { type RefObject, useState } from "react";
import { DEFAULT_COLOR } from "@/editor/colors";
import { getBounds, type Tool } from "@/editor/shapes";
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
import { useTextTool } from "@/editor/useTextTool";
import { useView } from "@/editor/useView";

type EditorOptions = {
  canvasRef: RefObject<HTMLDivElement | null>;
  svgRef: RefObject<SVGSVGElement | null>;
  copyButtonRef: RefObject<HTMLButtonElement | null>;
  /** Runs when a picture is chosen in the list or a new one is started. */
  onChoose: () => void;
};

/** State of the editor and the actions that change it. */
export type EditorState = ReturnType<typeof useEditor>;

/**
 * Controls the canvas for any interface of the editor.
 *
 * - keeps the shapes, the active tool and color, the visible part of the scene, the crop and the text being typed
 * - connects the pictures, the pointer, the keyboard, the history and the chat to the shapes
 */
export function useEditor({
  canvasRef,
  svgRef,
  copyButtonRef,
  onChoose,
}: EditorOptions) {
  const [tool, setTool] = useState<Tool>("select");
  const [color, setColor] = useState(DEFAULT_COLOR);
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
    onChoose,
  });
  const { scene, openSnapshot } = pictures;

  /** Starts an empty scene and reports it. */
  function createPicture() {
    pictures.startNewScene();
    onChoose();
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

  return {
    shapes,
    scene,
    tool,
    color,
    view,
    selected,
    canCreate,
    isChanging,
    isSelecting,
    isSceneSelected,
    isSpaceHeld,
    handlers: pointer.handlers,
    canvas,
    crop,
    text,
    history,
    chat,
    pictures,
    createPicture,
    changeTool: handleToolChange,
    changeColor: handleColorChange,
    removeSelected: () => selected && store.removeShape(selected.id),
  };
}
