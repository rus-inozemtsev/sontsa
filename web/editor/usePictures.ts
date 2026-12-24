/**
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://react.dev/reference/react/useLayoutEffect
 */
import {
  type RefObject,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { DEFAULT_COLOR } from "@/editor/colors";
import { showError } from "@/editor/error";
import { getPixelScale, loadImage } from "@/editor/image";
import { getPictureFrame } from "@/editor/pictureFrame";
import { renderPng } from "@/editor/png";
import { getBounds, getCorners, type Point, type Shape } from "@/editor/shapes";
import {
  closeScene,
  createScene,
  type LoadedScene,
  loadScene,
  restoreLastScene,
  saveScene,
  setOpenScene,
} from "@/editor/snapshots";
import { finishTextInput } from "@/editor/textInput";
import { useImageInput } from "@/editor/useImageInput";
import { useOtherWindows } from "@/editor/useOtherWindows";
import type { ShapeStore } from "@/editor/useShapes";
import type { PointerPosition } from "@/editor/useSnapshotDrag";
import type { useView } from "@/editor/useView";
import {
  DEFAULT_VIEW,
  fitView,
  isFitting,
  toScene,
  type View,
} from "@/editor/view";

type PicturesOptions = {
  canvasRef: RefObject<HTMLElement | null>;
  store: ShapeStore;
  canvas: Pick<
    ReturnType<typeof useView>,
    "view" | "setView" | "getCenter" | "toCanvas"
  >;
  /** Tells whether a change of the shapes is not finished yet. */
  isChanging: boolean;
  /** Runs before another scene is shown. */
  onReset: () => void;
  /** Runs before an image is added to the open picture. */
  onLayerAdd: () => void;
  /** Runs when a picture is chosen in the list. */
  onChoose: () => void;
};

/**
 * Opens, saves and restores the pictures of the canvas.
 *
 * - saves the open picture after each finished change
 * - restores the last picture at the start
 * - opens each received screenshot as a new picture
 * - adds pasted and dropped images and saved pictures as new layers
 * - shows the changes of the other windows
 */
export function usePictures({
  canvasRef,
  store,
  canvas: { view, setView, getCenter, toCanvas },
  isChanging,
  onReset,
  onLayerAdd,
  onChoose,
}: PicturesOptions) {
  const { shapes, replaceShapes, setSelectedId, createId, addShape } = store;
  const [scene, setScene] = useState(createScene);
  const currentRef = useRef<LoadedScene>({ scene, shapes });

  /** Number of the last request to show a scene. */
  const requestRef = useRef(0);

  useLayoutEffect(() => {
    currentRef.current = { scene, shapes };
  }, [scene, shapes]);

  useEffect(() => setOpenScene(scene), [scene]);

  useEffect(() => {
    if (!isChanging) {
      saveScene(scene, shapes);
    }
  }, [scene, shapes, isChanging]);

  /**
   * Replaces the scene on the canvas.
   *
   * - finishes the text input and saves the previous scene
   * - cancels the actions in progress
   * - shows the new scene
   */
  function showScene(next: LoadedScene, nextView: View) {
    if (canvasRef.current?.contains(document.activeElement)) {
      finishTextInput();
    }
    const previous = currentRef.current;
    saveScene(previous.scene, previous.shapes);
    closeScene(previous.scene);
    requestRef.current++;
    onReset();
    setScene(next.scene);
    replaceShapes(next.shapes);
    setView(nextView);
  }

  /** Shows a saved picture as a whole. */
  function showWholeScene(loaded: LoadedScene) {
    const canvas = canvasRef.current!.getBoundingClientRect();
    showScene(
      loaded,
      loaded.shapes.length > 0
        ? fitView(getBounds(loaded.shapes), canvas)
        : DEFAULT_VIEW,
    );
  }

  /** Starts an empty scene. */
  function startNewScene() {
    showScene({ scene: createScene(), shapes: [] }, DEFAULT_VIEW);
  }

  /** Starts an empty scene if the canvas shows the picture that is being deleted. */
  function closeDeleted(id: string) {
    if (id === currentRef.current.scene.id) {
      startNewScene();
    }
  }

  /**
   * Opens a saved picture.
   *
   * - the picture is already open — does nothing
   * - another picture is requested while this one is loading — ignores this one
   * - shows a message if it fails
   */
  async function openSnapshot(id: string) {
    onChoose();
    const request = ++requestRef.current;
    if (id === currentRef.current.scene.id) {
      return;
    }
    try {
      const loaded = await loadScene(id);
      if (request === requestRef.current) {
        showWholeScene(loaded);
      } else {
        closeScene(loaded.scene);
      }
    } catch (error) {
      await showError(error, "Failed to open the picture");
    }
  }

  const restoreCanvas = useEffectEvent(async () => {
    try {
      const loaded = await restoreLastScene();
      const current = currentRef.current;
      const isUntouched =
        current.scene.id === null && current.shapes.length === 0;
      if (loaded && isUntouched) {
        showWholeScene(loaded);
      }
    } catch (error) {
      await showError(error, "Failed to restore the last picture");
    }
  });

  useEffect(() => {
    restoreCanvas();
  }, []);

  useOtherWindows(currentRef, requestRef, isChanging, (loaded) =>
    showScene(loaded, view),
  );

  /**
   * Tells whether an image can become a layer of the open picture.
   *
   * - the canvas has shapes — it can
   * - the canvas is empty — only a saved picture can, if the canvas has not been saved yet
   */
  function canAddLayer(isSnapshot: boolean) {
    const current = currentRef.current;
    return (
      current.shapes.length > 0 || (isSnapshot && current.scene.id === null)
    );
  }

  /**
   * Adds an image.
   *
   * - waits until the last picture is restored
   * - loads the image to get its size in screen points
   * - new picture or an empty canvas — opens the image as a new picture
   * - otherwise — adds it as a new layer at the given point or in the center of the visible part of the scene
   * - if it does not fit into the canvas — shows the whole image
   */
  async function addImage(
    url: string,
    isNewPicture: boolean,
    { point, scale }: { point?: Point; scale?: number } = {},
  ) {
    await restoreLastScene().catch(() => null);
    const image = await loadImage(url);
    const pixelScale = scale ?? (await getPixelScale(url));
    const source = { width: image.naturalWidth, height: image.naturalHeight };
    const width = source.width / pixelScale;
    const height = source.height / pixelScale;
    const canvas = canvasRef.current!.getBoundingClientRect();
    const isNewScene = isNewPicture || !canAddLayer(scale !== undefined);
    const center = isNewScene
      ? { x: 0, y: 0 }
      : (point ?? toScene(view, getCenter()));
    const box = {
      x: center.x - width / 2,
      y: center.y - height / 2,
      width,
      height,
    };
    const shape: Shape = {
      id: isNewScene ? 1 : createId(),
      type: "image",
      url,
      source,
      crop: { x: 0, y: 0, ...source },
      color: DEFAULT_COLOR,
      ...getCorners(box),
    };
    if (isNewScene) {
      showScene(
        { scene: createScene(), shapes: [shape] },
        fitView(box, canvas),
      );
      setSelectedId(shape.id);
      return;
    }
    onLayerAdd();
    addShape(shape);
    if (!isFitting(box, canvas, view.zoom)) {
      setView(fitView(box, canvas));
    }
  }

  useImageInput(addImage);

  /**
   * Adds a saved picture to the open one as a new layer. The saved picture does not change.
   *
   * - takes the focus from the list and finishes the text input
   * - renders the saved picture with its marks to one image
   * - adds the image under the pointer or in the center
   * - shows a message if it fails
   */
  async function addSnapshot(id: string, position?: PointerPosition) {
    const point = position && toScene(view, toCanvas(position));
    finishTextInput();
    onChoose();
    try {
      const { current } = currentRef;
      const isOpen = id === current.scene.id;
      const source = isOpen ? current : await loadScene(id);
      const frame = getPictureFrame(source.shapes);
      const picture = await renderPng(source.shapes, frame);
      if (!isOpen) {
        closeScene(source.scene);
      }
      const url = URL.createObjectURL(
        new Blob([picture], { type: "image/png" }),
      );
      await addImage(url, false, { point, scale: frame.scale });
    } catch (error) {
      await showError(error, "Failed to add the picture");
    }
  }

  return { scene, startNewScene, closeDeleted, openSnapshot, addSnapshot };
}
