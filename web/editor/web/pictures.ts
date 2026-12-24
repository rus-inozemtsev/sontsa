/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/file
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/read
 */
import { showError } from "@/editor/error";
import type { PictureListener } from "@/editor/host";
import { getTranslator } from "@/editor/translator";
import { getClipboard } from "@/editor/web/clipboard";

/** Function that receives new pictures. */
let listener: PictureListener | null = null;

/** Input of the last selection of files, which exists until the browser reports the result. */
let fileInput: HTMLInputElement;

/** Passes new pictures to the listener and returns the function that stops it. */
export function watchPictures(next: PictureListener) {
  listener = next;
  return () => {
    listener = null;
  };
}

/** Opens each image as a new picture. */
async function openImages(images: Blob[]) {
  for (const image of images) {
    await listener?.(URL.createObjectURL(image));
  }
}

/**
 * Opens image files that the user selects.
 *
 * - shows the system window that selects files
 * - opens each selected file as a new picture
 */
export function chooseFiles() {
  fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = "image/*";
  fileInput.multiple = true;
  fileInput.addEventListener("change", ({ target }) =>
    openImages(Array.from((target as HTMLInputElement).files ?? [])),
  );
  fileInput.click();
}

/** Reads the images of the clipboard. The browser can ask the user for a permission. */
async function readClipboard() {
  const items = await getClipboard().read();
  const images = items.flatMap((item) => {
    const type = item.types.find((name) => name.startsWith("image/"));
    return type ? [item.getType(type)] : [];
  });
  return Promise.all(images);
}

/** Tells whether the browser has a permanent ban on reading the clipboard. A browser that does not know this permission has none. */
async function isClipboardBlocked() {
  const name = "clipboard-read" as PermissionName;
  const status = await navigator.permissions.query({ name }).catch(() => null);
  return status?.state === "denied";
}

/**
 * Opens each image of the clipboard as a new picture.
 *
 * - no images — shows a message
 * - reading is blocked in the browser — shows how to allow it
 * - the user declines the request of the browser — does nothing
 */
export async function pasteImages() {
  try {
    const images = await readClipboard();
    if (images.length === 0) {
      throw new Error(getTranslator().t("There is no image in the clipboard"));
    }
    await openImages(images);
  } catch (error) {
    const isDeclined =
      error instanceof DOMException && error.name === "NotAllowedError";
    if (!isDeclined) {
      await showError(error, "Failed to paste the image");
    } else if (await isClipboardBlocked()) {
      await showError(
        getTranslator().t("Allow access to the clipboard in the browser"),
        "Failed to paste the image",
      );
    }
  }
}
