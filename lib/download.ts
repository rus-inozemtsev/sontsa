/**
 * @see https://github.com/qq15725/modern-screenshot
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLAnchorElement/download
 */
import { domToBlob } from "modern-screenshot";

/** Name of the downloaded file. */
const FILE_NAME = "sontsa-plotno-by.png";

/** Hides the copy of the drawing toolbar. */
function hideToolbar(node: Node) {
  if (node instanceof HTMLElement && node.role === "toolbar") {
    node.style.visibility = "hidden";
  }
}

/**
 * Downloads the page as a PNG picture.
 *
 * - renders the page without the drawing toolbar
 * - downloads the picture as a file
 */
export async function downloadPage(page: HTMLElement) {
  const picture = await domToBlob(page, {
    backgroundColor: getComputedStyle(document.body).backgroundColor,
    scale: window.devicePixelRatio,
    onCloneEachNode: hideToolbar,
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(picture);
  link.download = FILE_NAME;
  link.click();
  URL.revokeObjectURL(link.href);
}
