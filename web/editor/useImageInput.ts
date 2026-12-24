/**
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/paste_event
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API/File_drag_and_drop
 * @see https://v2.tauri.app/reference/config/#dragdropenabled
 */
import { useEffect, useEffectEvent } from "react";
import { showError } from "@/editor/error";
import { getHost } from "@/editor/host";

/**
 * Receives new images for the scene.
 *
 * - listens to the new pictures of the environment, pasted and dropped files
 * - passes the address of each image to the callback and tells whether it is a new picture or an addition to the open one
 * - if the image cannot be added — shows a message
 */
export function useImageInput(
  onImage: (
    url: string,
    isNewPicture: boolean,
    options: { scale?: number },
  ) => Promise<void>,
) {
  const handleImage = useEffectEvent(
    async (url: string, isNewPicture: boolean, scale?: number) => {
      try {
        await onImage(url, isNewPicture, { scale });
      } catch (error) {
        await showError(error, "Failed to add the image");
      }
    },
  );

  useEffect(
    () =>
      getHost().watchPictures((url, scale) => handleImage(url, true, scale)),
    [],
  );

  useEffect(() => {
    /**
     * Adds the images that are pasted or dropped.
     *
     * - selects the image files from the transferred data
     * - prevents the default action if there are images
     * - adds each image as a new layer of the open picture
     */
    async function handleTransfer(event: Event, data: DataTransfer | null) {
      const images = Array.from(data?.files ?? []).filter((file) =>
        file.type.startsWith("image/"),
      );
      if (images.length > 0) {
        event.preventDefault();
      }
      for (const image of images) {
        await handleImage(URL.createObjectURL(image), false);
      }
    }
    function handlePaste(event: ClipboardEvent) {
      handleTransfer(event, event.clipboardData);
    }
    /** Allows files to be dropped on the window. */
    function handleDragOver(event: DragEvent) {
      if (event.dataTransfer?.types.includes("Files")) {
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
      }
    }
    /** Adds dropped images and prevents the window from opening dropped files. */
    function handleDrop(event: DragEvent) {
      if (event.dataTransfer?.types.includes("Files")) {
        event.preventDefault();
        handleTransfer(event, event.dataTransfer);
      }
    }
    window.addEventListener("paste", handlePaste);
    window.addEventListener("dragover", handleDragOver);
    window.addEventListener("drop", handleDrop);
    return () => {
      window.removeEventListener("paste", handlePaste);
      window.removeEventListener("dragover", handleDragOver);
      window.removeEventListener("drop", handleDrop);
    };
  }, []);
}
