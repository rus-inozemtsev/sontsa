/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/ClipboardItem
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLAnchorElement/download
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/open
 */
import type { Host } from "@/editor/host";
import { IS_MAC } from "@/editor/platform";
import { AppMenu } from "@/editor/web/AppMenu";
import { getClipboard } from "@/editor/web/clipboard";
import { DownloadLink } from "@/editor/web/DownloadLink";
import { EmptyCanvas } from "@/editor/web/EmptyCanvas";
import { noticeStore } from "@/editor/web/notice";
import { PictureActions } from "@/editor/web/PictureActions";
import { watchPictures } from "@/editor/web/pictures";
import { WEB_APPS } from "@/editor/web/share";
import { browserStorage } from "@/editor/web/storage";

/** Time after which the address of a saved file is released, in milliseconds. */
const RELEASE_DELAY = 60 * 1000;

/** Copies the content that is still being prepared, so that the browser accepts the copy as an action of the user. */
async function copy(type: string, content: Promise<BlobPart>) {
  const clipboard = getClipboard();
  const data = content.then((part) => new Blob([part], { type }));
  await clipboard.write([new ClipboardItem({ [type]: data })]);
}

/** Builds the name of a saved file from the local date and time. */
function getFileName() {
  const time = new Date().toLocaleString("sv-SE").replace(/[ :]/g, "-");
  return `sontsa-${time}.png`;
}

/** Environment of the browser. */
export const webHost: Host = {
  components: {
    PictureActions,
    HeaderLink: IS_MAC ? DownloadLink : null,
    Menu: AppMenu,
    EmptyCanvas,
    Chat: null,
    ChatToggle: null,
  },
  hasWindowHeader: false,
  hasLongToolbar: true,
  storage: browserStorage,
  apiOrigin: "",
  getAccessToken: async () => null,
  permanentLinkHint: null,
  getStorageHint: ({ t }) =>
    t("Your canvases are kept here, in this browser only"),
  newKeys: "N",
  isNewShortcut: ({ code, metaKey, shiftKey, ctrlKey, altKey, target }) =>
    code === "KeyN" &&
    !metaKey &&
    !shiftKey &&
    ctrlKey === altKey &&
    (ctrlKey || !(target instanceof HTMLTextAreaElement)),
  watchPictures,
  async showError(error, title) {
    const text = error instanceof Error ? error.message : String(error);
    noticeStore.set({ title, text });
  },
  async openUrl(url) {
    window.open(url, "_blank", "noopener");
  },
  copyText: (text) => copy("text/plain", text),
  copyPicture: (picture) => copy("image/png", picture),
  async savePicture(picture) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([picture], { type: "image/png" }));
    link.download = getFileName();
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), RELEASE_DELAY);
  },
  dragPicture: null,
  getShareApps: async () => WEB_APPS,
};
