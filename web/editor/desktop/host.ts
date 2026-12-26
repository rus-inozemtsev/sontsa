/**
 * @see https://v2.tauri.app/develop/calling-rust/
 * @see https://v2.tauri.app/plugin/clipboard/
 * @see https://v2.tauri.app/plugin/dialog/
 * @see https://v2.tauri.app/plugin/opener/
 */
import { invoke } from "@tauri-apps/api/core";
import { writeText } from "@tauri-apps/plugin-clipboard-manager";
import { message } from "@tauri-apps/plugin-dialog";
import { openUrl } from "@tauri-apps/plugin-opener";
import { getAccessToken } from "@/editor/desktop/account";
import { AccountMenu } from "@/editor/desktop/AccountMenu";
import { ChatPanel } from "@/editor/desktop/ChatPanel";
import { ChatToggle } from "@/editor/desktop/ChatToggle";
import { EmptyCanvas } from "@/editor/desktop/EmptyCanvas";
import { watchPictures } from "@/editor/desktop/pictures";
import { getInstalledApps } from "@/editor/desktop/share";
import { fileStorage } from "@/editor/desktop/storage";
import type { Host } from "@/editor/host";
import { IS_MAC, isCommandHeld } from "@/editor/platform";
import { byPlatform } from "@/editor/shortcuts";

/** Environment of the desktop app. */
export const desktopHost: Host = {
  components: {
    PictureActions: null,
    HeaderLink: null,
    Menu: AccountMenu,
    EmptyCanvas,
    Chat: ChatPanel,
    ChatToggle,
  },
  hasWindowHeader: IS_MAC,
  hasLongToolbar: false,
  storage: fileStorage,
  apiOrigin: "https://sontsa.plotno.by",
  getAccessToken,
  permanentLinkHint: "Links that you share after signing in have no time limit",
  getStorageHint: () => "Your pictures are kept here, on this computer only",
  newKeys: byPlatform("⌘N", "Ctrl+N"),
  isNewShortcut: (event) =>
    event.code === "KeyN" &&
    isCommandHeld(event) &&
    !event.altKey &&
    !event.shiftKey,
  watchPictures,
  async showError(error, title) {
    await message(String(error), { title, kind: "error" });
  },
  openUrl: (url) => openUrl(url),
  copyText: async (text) => writeText(await text),
  copyPicture: async (picture) => invoke("copy_png", await picture),
  savePicture: (picture) => invoke("save_png", picture),
  dragPicture: IS_MAC
    ? (picture) => invoke<boolean>("drag_picture", picture)
    : null,
  getShareApps: getInstalledApps,
};
