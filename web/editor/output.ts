import { showError } from "@/editor/error";
import { getHost, type ShareApp } from "@/editor/host";
import { announceLink } from "@/editor/link";
import { renderPng } from "@/editor/png";
import { uploadPicture } from "@/editor/share";
import type { Shape } from "@/editor/shapes";
import {
  closeScene,
  loadScene,
  type Scene,
  saveLink,
} from "@/editor/snapshots";

/** Renders the shapes to a PNG picture, saves it as a file and shows a message if it fails. */
export async function savePicture(shapes: Shape[]) {
  try {
    await getHost().savePicture(await renderPng(shapes));
  } catch (error) {
    await showError(error, "Failed to save the picture");
  }
}

/** Renders the shapes to a PNG picture and copies it to the clipboard. */
export async function copyPicture(shapes: Shape[]) {
  await getHost().copyPicture(renderPng(shapes));
}

/** Renders a saved picture with its marks to a PNG picture. */
export async function renderSnapshot(id: string) {
  const { scene, shapes } = await loadScene(id);
  try {
    return await renderPng(shapes);
  } finally {
    closeScene(scene);
  }
}

/**
 * Shares the scene as a PNG picture.
 *
 * - app — passes the picture to it and remembers the link if there is one
 * - no app — uploads the picture, remembers the link and copies it to the clipboard
 * - shows until when the link works
 */
export async function shareScene(
  scene: Scene,
  shapes: Shape[],
  app?: ShareApp,
) {
  const picture = renderPng(shapes);
  if (app) {
    const shared = await app.share(picture);
    if (shared) {
      announceLink(shared);
      await saveLink(scene, shared);
    }
    return;
  }
  const upload = picture.then(uploadPicture);
  const copying = getHost().copyText(upload.then(({ link }) => link));
  const saving = upload.then((shared) => {
    announceLink(shared);
    return saveLink(scene, shared);
  });
  await Promise.all([saving, copying]);
}
