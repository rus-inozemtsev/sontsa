/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getDisplayMedia
 * @see https://developer.mozilla.org/en-US/docs/Web/API/CaptureController/setFocusBehavior
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/requestVideoFrameCallback
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/file
 */
import { showError } from "@/editor/error";
import type { PictureListener } from "@/editor/host";
import { getTranslator } from "@/editor/translator";

/** Time after which the window that selects the source of the capture is closed, in milliseconds. */
const PICKER_CLOSE_DELAY = 400;

/** Controller of a capture, which not every browser has. */
type Controller = { setFocusBehavior: (behavior: string) => void };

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

/** Opens each image file as a new picture. */
export async function openFiles(files: File[]) {
  for (const file of files) {
    await listener?.(URL.createObjectURL(file));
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
    openFiles(Array.from((target as HTMLInputElement).files ?? [])),
  );
  fileInput.click();
}

/** Tells whether the browser can capture the screen. */
export function canCapture() {
  return Boolean(navigator.mediaDevices?.getDisplayMedia);
}

/** Creates a controller that keeps the focus on this page, if the browser has one. */
function createController() {
  const { CaptureController } = window as {
    CaptureController?: new () => Controller;
  };
  if (!CaptureController) {
    return undefined;
  }
  const controller = new CaptureController();
  controller.setFocusBehavior("no-focus-change");
  return controller;
}

/** Tells whether the user closed the window that selects the source of the capture. */
function isCancelled(error: unknown) {
  return (
    error instanceof DOMException &&
    error.name === "NotAllowedError" &&
    !/system/i.test(error.message)
  );
}

/** Draws the current frame of a video stream to a PNG picture. */
async function readFrame(stream: MediaStream) {
  const video = document.createElement("video");
  video.muted = true;
  video.srcObject = stream;
  await video.play();
  await new Promise((resolve) => setTimeout(resolve, PICKER_CLOSE_DELAY));
  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext("2d")!.drawImage(video, 0, 0);
  const picture = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  if (!picture) {
    throw new Error(getTranslator().t("The picture cannot be encoded"));
  }
  return picture;
}

/**
 * Captures a screen, a window or a tab.
 *
 * - asks the browser to show the window that selects the source
 * - if the user closes it — does nothing
 * - reads one frame and stops the capture
 * - opens the frame as a new picture
 */
async function capture() {
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      controller: createController(),
    } as DisplayMediaStreamOptions);
  } catch (error) {
    if (isCancelled(error)) {
      return;
    }
    throw error;
  }
  try {
    const picture = await readFrame(stream);
    await listener?.(URL.createObjectURL(picture), window.devicePixelRatio);
  } finally {
    for (const track of stream.getTracks()) {
      track.stop();
    }
  }
}

/** Captures the screen and shows a message if it fails. */
export async function captureScreen() {
  try {
    await capture();
  } catch (error) {
    await showError(error, "Failed to capture the screen");
  }
}
