/**
 * @see https://v2.tauri.app/develop/calling-frontend/
 */
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { showError } from "@/editor/error";
import type { PictureListener } from "@/editor/host";
import { IS_MAC } from "@/editor/platform";

/** Event that delivers a new screenshot as a data URL. */
const SCREENSHOT_EVENT = "screenshot-captured";

/** Event that tells that another program opened pictures in the app. */
const OPENED_EVENT = "pictures-opened";

/** Passes the pictures that other programs opened to the listener. */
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
 * Watches the new pictures.
 *
 * - passes each screenshot to the listener
 * - on macOS — passes the pictures that other programs opened, also before the start of the editor
 * - returns the function that stops it
 */
export function watchPictures(listener: PictureListener) {
  const subscriptions = [
    listen<string>(SCREENSHOT_EVENT, ({ payload }) => listener(payload)),
  ];
  if (IS_MAC) {
    const opened = listen(OPENED_EVENT, () => takeOpenedPictures(listener));
    opened.then(() => takeOpenedPictures(listener));
    subscriptions.push(opened);
  }
  return () => {
    for (const subscription of subscriptions) {
      subscription.then((stop) => stop());
    }
  };
}
