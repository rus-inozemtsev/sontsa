import { showError } from "@/editor/error";
import { getHost } from "@/editor/host";

/** Page of the latest version of the Mac app. */
export const DOWNLOAD_URL =
  "https://github.com/rus-inozemtsev/sontsa-desktop/releases/latest";

/** Opens a page in a new tab and shows a message if it fails. */
export async function openPage(url: string) {
  try {
    await getHost().openUrl(url);
  } catch (error) {
    await showError(error, "Failed to open the page");
  }
}
