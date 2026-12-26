/**
 * @see https://v2.tauri.app/develop/calling-rust/#returning-array-buffers
 * @see https://v2.tauri.app/develop/calling-frontend/#event-system
 * @see https://developer.mozilla.org/en-US/docs/Web/API/URL/createObjectURL_static
 */
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { applyTheme, isDarkTheme } from "@/editor/appearance";
import type { ScrollEnd } from "@/editor/desktop/ScrollEndNotice";
import { useScrollStrip } from "@/editor/desktop/useScrollStrip";
import { getPixelScale, loadImage } from "@/editor/image";

/** Event that tells that the page has to read the screenshot. */
const TAKEN_EVENT = "capture-taken";

/** Result of a capture with scrolling. */
type ScrollResult = { isScrolled: boolean; end: ScrollEnd | null };

/** Screenshot with its width on the screen. */
type Picture = ScrollResult & { url: string; width: number };

/** State and actions of the dialog about a new screenshot. */
export type Capture = ReturnType<typeof useCapture>;

/** Shows the window of the dialog in the colors of its page. */
function show() {
  invoke("show_capture", { isDark: isDarkTheme() }).catch((error) =>
    console.error("Failed to show the screenshot:", error),
  );
}

/**
 * Connects the dialog about a new screenshot to the native part of the app.
 *
 * - reads each new screenshot and applies the current theme
 * - runs the decision of the user and removes the picture
 * - keeps the picture if the decision fails
 * - while a window is captured with scrolling — returns the strip and does not change the picture
 */
export function useCapture() {
  const [picture, setPicture] = useState<Picture | null>(null);
  const [isCopyFailed, setIsCopyFailed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const lastRequest = useRef(0);

  const scroll = useScrollStrip(() => {
    lastRequest.current++;
  });

  /**
   * Reads the screenshot that waits for the decision.
   *
   * - applies the current theme and shows the screenshot in place of the previous one
   * - does nothing if a newer screenshot is being read or a new strip is shown
   */
  async function read(request: number) {
    const bytes = await invoke<ArrayBuffer>("read_capture");
    if (bytes.byteLength === 0) {
      return;
    }
    const result = await invoke<ScrollResult>("get_scroll_result");
    const url = URL.createObjectURL(new Blob([bytes], { type: "image/png" }));
    let width: number;
    try {
      const { naturalWidth } = await loadImage(url);
      width = Math.round(naturalWidth / (await getPixelScale(url)));
    } catch (error) {
      URL.revokeObjectURL(url);
      throw error;
    }
    if (request !== lastRequest.current) {
      URL.revokeObjectURL(url);
      return;
    }
    applyTheme();
    setIsCopyFailed(false);
    setPicture({ ...result, url, width });
  }

  /** Starts to read the screenshot and removes the strip when it is read. */
  const load = useEffectEvent(async () => {
    const request = ++lastRequest.current;
    try {
      await read(request);
    } catch (error) {
      console.error("Failed to read the screenshot:", error);
    }
    if (request === lastRequest.current) {
      scroll.close();
    }
  });

  /** Runs a command and removes the picture, or calls the handler of a failure. */
  async function decide(command: string, onError?: () => void) {
    try {
      await invoke(command);
      setPicture(null);
    } catch (error) {
      console.error("Failed to use the screenshot:", error);
      onError?.();
    }
  }

  /**
   * Drags the picture to another app.
   *
   * - waits for the end of the drag
   * - removes the picture if the other app has accepted it
   */
  async function drag() {
    setIsDragging(true);
    try {
      if (await invoke<boolean>("drag_capture")) {
        setPicture(null);
      }
    } catch (error) {
      console.error("Failed to drag the screenshot:", error);
    } finally {
      setIsDragging(false);
    }
  }

  useEffect(() => {
    const update = () => load();
    const subscription = listen(TAKEN_EVENT, update);
    subscription.then(update);
    return () => {
      subscription.then((stop) => stop());
    };
  }, []);

  useEffect(() => {
    if (picture) {
      return () => URL.revokeObjectURL(picture.url);
    }
  }, [picture]);

  return {
    scroll,
    picture,
    isCopyFailed,
    isDragging,
    drag,
    show,
    open: () => decide("open_capture"),
    copy: () => decide("copy_capture", () => setIsCopyFailed(true)),
    discard: () => decide("close_capture"),
  };
}
