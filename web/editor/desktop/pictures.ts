/**
 * @see https://v2.tauri.app/develop/calling-frontend/
 */
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { showError } from "@/editor/error";
import type { PictureListener } from "@/editor/host";
import { IS_MAC } from "@/editor/platform";

/** Event that tells that there are new pictures: screenshots or files that another program opened. */
const OPENED_EVENT = "pictures-opened";

/** Passes the new pictures to the listener. */
async function takeOpenedPictures(listener: PictureListener) {
  try {
    for (const url of await invoke<string[]>("take_opened_pictures")) {
      await listener(url);
    }
  } catch (error) {
    await showError(error, "Failed to open the picture");
  }
}

/**
 * Watches the new pictures on macOS.
 *
 * - passes each picture to the listener, also those that came before the start of the editor
 * - returns the function that stops it
 */
export function watchPictures(listener: PictureListener) {
  if (!IS_MAC) {
    return () => {};
  }
  const subscription = listen(OPENED_EVENT, () => takeOpenedPictures(listener));
  subscription.then(() => takeOpenedPictures(listener));
  return () => {
    subscription.then((stop) => stop());
  };
}
