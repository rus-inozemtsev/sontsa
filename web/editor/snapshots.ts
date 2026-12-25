/**
 * @see https://react.dev/reference/react/useSyncExternalStore
 * @see https://developer.mozilla.org/en-US/docs/Web/API/URL/revokeObjectURL_static
 */
import { useSyncExternalStore } from "react";
import { showError } from "@/editor/error";
import {
  getHost,
  type SavedShapes,
  type SharedLink,
  type Snapshot,
} from "@/editor/host";
import type { Shape } from "@/editor/shapes";
import { sortSnapshots } from "@/editor/snapshotGroups";
import { loadCanvasFont } from "@/editor/canvasFont";
import { fromStored, type StoredShape, toStored } from "@/editor/storedShapes";
import { renderThumbnail } from "@/editor/thumbnail";
import { getTranslator } from "@/editor/translator";

/** Content of the canvas: the id of its picture after the first save, the mark of the version that it is based on, the names of the image files by their addresses, all addresses that the scene has created and the shapes that were saved last. */
export type Scene = {
  id: string | null;
  revision: string | null;
  files: Map<string, string>;
  urls: Set<string>;
  savedShapes: Shape[];
};

/** Scene with its shapes. */
export type LoadedScene = { scene: Scene; shapes: Shape[] };

/** Saved pictures from the newest to the oldest and the id of the open one. */
type SnapshotState = { snapshots: Snapshot[]; openId: string | null };

/** Key of the stored id of the picture that was open last. */
const OPEN_KEY = "open-snapshot";

/** Time without changes after which the thumbnail is rendered, in milliseconds. */
const THUMBNAIL_DELAY = 500;

/** Current state of the list. */
let state: SnapshotState = { snapshots: [], openId: null };

/** Callbacks that run after the state is changed. */
const listeners = new Set<() => void>();

/** Scene that the canvas shows. */
let openScene: Scene | null = null;

/** End of the last operation with the files. */
let queue: Promise<unknown> = Promise.resolve();

/** Thumbnail that waits for the end of the changes. */
let pendingThumbnail:
  (LoadedScene & { timer: ReturnType<typeof setTimeout> }) | null = null;

/** Tells whether the user has seen the error of the last save. */
let isErrorShown = false;

/** Tells whether the state of the previous start is restored. Until then the stored id is not changed. */
let isRestored = false;

/** Result of the restoration at the start. */
let restoration: Promise<LoadedScene | null> | null = null;

/** Changes the state and updates the interface. */
function setState(changes: Partial<SnapshotState>) {
  state = { ...state, ...changes };
  for (const listener of listeners) {
    listener();
  }
}

/** Runs an operation with the files after the previous ones. */
function enqueue<Result>(operation: () => Promise<Result>) {
  const result = queue.then(operation);
  queue = result.catch(() => {});
  return result;
}

/** Adds a picture to the list or replaces its description. */
function updateSnapshot(snapshot: Snapshot) {
  const others = state.snapshots.filter(({ id }) => id !== snapshot.id);
  setState({ snapshots: sortSnapshots([...others, snapshot]) });
}

/** Removes a picture from the list. */
function removeSnapshot(id: string) {
  setState({ snapshots: state.snapshots.filter((item) => item.id !== id) });
}

/** After the restoration, remembers the id of the open picture for the next start and marks it in the list. */
function updateOpenId() {
  if (!isRestored) {
    return;
  }
  const openId = openScene?.id ?? null;
  if (openId === null) {
    localStorage.removeItem(OPEN_KEY);
  } else {
    localStorage.setItem(OPEN_KEY, openId);
  }
  if (openId !== state.openId) {
    setState({ openId });
  }
}

/** Creates an empty scene. */
export function createScene(): Scene {
  return {
    id: null,
    revision: null,
    files: new Map(),
    urls: new Set(),
    savedShapes: [],
  };
}

/** Sets the scene that the canvas shows. */
export function setOpenScene(scene: Scene) {
  openScene = scene;
  updateOpenId();
}

/**
 * Writes the images that have no files yet.
 *
 * - reads each image from its address
 * - saves it and remembers its name
 * - another window has erased the picture — returns false
 */
async function storeImages(
  id: string,
  { files, urls }: Scene,
  shapes: Shape[],
) {
  for (const shape of shapes) {
    if (shape.type !== "image" || files.has(shape.url)) {
      continue;
    }
    const image = await (await fetch(shape.url)).blob();
    const name = await getHost().storage.saveImage(id, image);
    if (name === null) {
      return false;
    }
    files.set(shape.url, name);
    urls.add(shape.url);
  }
  return true;
}

/** Writes the thumbnail of a scene. */
async function storeThumbnail({ scene, shapes }: LoadedScene) {
  if (scene.id === null) {
    return;
  }
  const picture = await renderThumbnail(shapes);
  const snapshot = await getHost().storage.saveThumbnail(scene.id, picture);
  if (snapshot) {
    updateSnapshot(snapshot);
  }
}

/** Starts to render the thumbnail that waits for the end of the changes. */
function flushThumbnail() {
  if (!pendingThumbnail) {
    return;
  }
  const pending = pendingThumbnail;
  pendingThumbnail = null;
  clearTimeout(pending.timer);
  enqueue(() => storeThumbnail(pending)).catch((error) =>
    console.error("Failed to save the thumbnail:", error),
  );
}

/** Renders the thumbnail of a scene after the end of its changes. */
function scheduleThumbnail(loaded: LoadedScene) {
  clearTimeout(pendingThumbnail?.timer);
  const timer = setTimeout(flushThumbnail, THUMBNAIL_DELAY);
  pendingThumbnail = { ...loaded, timer };
}

/**
 * Writes a scene to its files.
 *
 * - first save — creates the picture
 * - writes the new images and the shapes
 * - another window has changed or deleted the picture — writes the scene as a new picture and shows a message
 * - updates the list
 */
async function storeScene(scene: Scene, shapes: Shape[]) {
  const { storage } = getHost();
  const id = scene.id ?? (await storage.create());
  scene.id = id;
  const saved =
    (await storeImages(id, scene, shapes)) &&
    (await storage.saveShapes(id, {
      shapes: toStored(shapes, scene.files),
      revision: scene.revision,
    }));
  if (!saved) {
    scene.id = null;
    scene.revision = null;
    scene.files.clear();
    await storeScene(scene, shapes);
    showError(
      getTranslator().t("Your changes are saved as a new picture"),
      "This picture was changed or deleted in another tab",
    );
    return;
  }
  scene.revision = saved.revision;
  updateSnapshot(saved.snapshot);
  if (scene === openScene) {
    updateOpenId();
  }
}

/**
 * Saves the changes of a scene.
 *
 * - no changes or no shapes — does nothing
 * - writes the scene and schedules its thumbnail
 * - if it fails — lets the next save repeat it and shows the first error
 */
export function saveScene(scene: Scene, shapes: Shape[]) {
  if (shapes === scene.savedShapes || shapes.length === 0) {
    return;
  }
  scene.savedShapes = shapes;
  scheduleThumbnail({ scene, shapes });
  enqueue(() => storeScene(scene, shapes)).then(
    () => {
      isErrorShown = false;
    },
    (error) => {
      scene.savedShapes = [];
      console.error("Failed to save the picture:", error);
      if (!isErrorShown) {
        isErrorShown = true;
        showError(error, "Failed to save the picture in the list");
      }
    },
  );
}

/** Releases the images of a scene that is not shown any more after its last save. */
export function closeScene(scene: Scene) {
  flushThumbnail();
  enqueue(async () => {
    for (const url of scene.urls) {
      URL.revokeObjectURL(url);
    }
  });
}

/** Loads the images of a saved picture and returns their addresses by the names of the files. */
async function loadImages(id: string, shapes: StoredShape[]) {
  const names = new Set(
    shapes.flatMap((shape) => (shape.type === "image" ? [shape.file] : [])),
  );
  const urls = new Map<string, string>();
  for (const name of names) {
    const image = await getHost().storage.readImage(id, name);
    urls.set(name, URL.createObjectURL(image));
  }
  return urls;
}

/**
 * Creates the scene of a saved picture from its content.
 *
 * - loads the images
 * - loads the font if the size of an arrow label depends on it
 * - returns the scene with its shapes
 */
async function readScene(
  id: string,
  { shapes: stored, revision }: SavedShapes,
): Promise<LoadedScene> {
  const urls = await loadImages(id, stored);
  if (stored.some((shape) => shape.type === "arrow" && shape.label)) {
    await loadCanvasFont();
  }
  const files = new Map(Array.from(urls, ([name, url]) => [url, name]));
  const shapes = fromStored(stored, urls);
  return {
    scene: {
      id,
      revision,
      files,
      urls: new Set(files.keys()),
      savedShapes: shapes,
    },
    shapes,
  };
}

/** Loads a saved picture. */
export function loadScene(id: string): Promise<LoadedScene> {
  flushThumbnail();
  return enqueue(async () =>
    readScene(id, await getHost().storage.readShapes(id)),
  );
}

/**
 * Loads the picture of a scene again if another window has changed it.
 *
 * - waits for the previous operations with the files
 * - the scene has not been saved, has not changed or is not needed any more — returns null
 */
export function loadChangedScene(
  scene: Scene,
  isNeeded: () => boolean,
): Promise<LoadedScene | null> {
  return enqueue(async () => {
    if (scene.id === null || !isNeeded()) {
      return null;
    }
    const saved = await getHost().storage.readShapes(scene.id);
    return saved.revision === scene.revision
      ? null
      : readScene(scene.id, saved);
  });
}

/** Loads the list of the saved pictures. */
export async function loadSnapshots() {
  const snapshots = await enqueue(() => getHost().storage.list());
  setState({ snapshots: sortSnapshots(snapshots) });
}

/**
 * Loads the list and the picture that was open last.
 *
 * - returns nothing if there is no such picture
 * - renders the thumbnail again, since the app could stop before it was saved
 */
async function restore() {
  const id = localStorage.getItem(OPEN_KEY);
  await loadSnapshots();
  if (!id || !state.snapshots.some((snapshot) => snapshot.id === id)) {
    return null;
  }
  const loaded = await loadScene(id);
  scheduleThumbnail(loaded);
  return loaded;
}

/** Restores the state of the previous start once and returns the same result after that. */
export function restoreLastScene() {
  restoration ??= restore().finally(() => {
    isRestored = true;
  });
  return restoration;
}

/** After the restoration, erases the pictures whose retention period has expired, except for the open one, and updates the list. */
export async function cleanSnapshots() {
  await restoreLastScene().catch(() => null);
  await enqueue(() => getHost().storage.clean(localStorage.getItem(OPEN_KEY)));
  await loadSnapshots();
}

/** Remembers the link to the shared picture of a scene. */
export async function saveLink(scene: Scene, shared: SharedLink) {
  await enqueue(async () => {
    if (scene.id !== null) {
      updateSnapshot(await getHost().storage.setLink(scene.id, shared));
    }
  });
}

/** Pins or unpins a picture. */
export async function setPinned(id: string, isPinned: boolean) {
  await enqueue(async () =>
    updateSnapshot(await getHost().storage.setPinned(id, isPinned)),
  );
}

/** Deletes a picture so that it can be restored. */
export async function deleteSnapshot(id: string) {
  removeSnapshot(id);
  try {
    await enqueue(() => getHost().storage.remove(id));
  } catch (error) {
    await loadSnapshots();
    throw error;
  }
}

/** Restores a deleted picture. */
export async function restoreSnapshot(id: string) {
  await enqueue(async () =>
    updateSnapshot(await getHost().storage.restore(id)),
  );
}

/** Erases the deleted pictures. */
export async function purgeSnapshots() {
  await enqueue(() => getHost().storage.purge());
}

/** Waits until all changes are saved. */
export async function flushSnapshots() {
  flushThumbnail();
  await queue;
}

/** Adds a callback and returns the function that removes it. */
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Returns the saved pictures and the id of the open one, and updates the component when they change. */
export function useSnapshots() {
  return useSyncExternalStore(subscribe, () => state);
}
