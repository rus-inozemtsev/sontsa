/**
 * @see https://core.telegram.org/api/links#share-links
 * @see https://v2.tauri.app/develop/calling-rust/
 * @see https://v2.tauri.app/plugin/opener/
 */
import { invoke } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";
import { ask } from "@/editor/desktop/question";
import type { ShareApp } from "@/editor/host";
import { IS_MAC } from "@/editor/platform";
import { uploadPicture } from "@/editor/share";

/** App with its link scheme. */
type InstalledApp = ShareApp & { scheme: string };

/** Uploads a picture, opens an app with the link and returns the link. */
async function shareLink(
  picture: Promise<ArrayBuffer>,
  getAppUrl: (parameter: string) => string,
) {
  const shared = await uploadPicture(await picture);
  await openUrl(getAppUrl(encodeURIComponent(shared.link)));
  return shared;
}

/**
 * Passes a picture to Claude through the clipboard.
 *
 * - copies the picture
 * - shows a dialog that explains how to paste it into a chat
 * - if the user agrees — opens Claude
 */
async function shareWithClaude(picture: Promise<ArrayBuffer>) {
  await invoke("copy_png", await picture);
  const isConfirmed = await ask({
    title: "The picture is copied to the clipboard",
    text: `Open a chat in Claude and press ${IS_MAC ? "⌘V" : "Ctrl+V"} to paste it.`,
    confirmLabel: "Open Claude",
  });
  if (isConfirmed) {
    await invoke("open_app", { scheme: "claude" });
  }
  return null;
}

/** Supported apps: messengers receive a link, Claude receives the picture through the clipboard. */
const APPS: InstalledApp[] = [
  {
    name: "Telegram",
    scheme: "tg",
    doneCaption: "Opened",
    share: (picture) =>
      shareLink(picture, (link) => `tg://msg_url?url=${link}`),
  },
  {
    name: "WhatsApp",
    scheme: "whatsapp",
    doneCaption: "Opened",
    share: (picture) =>
      shareLink(picture, (link) => `whatsapp://send?text=${link}`),
  },
  {
    name: "Claude",
    scheme: "claude",
    doneCaption: "Copied",
    share: shareWithClaude,
  },
];

/** Returns the supported apps that are installed on the computer. */
export async function getInstalledApps(): Promise<ShareApp[]> {
  const installed = await Promise.all(
    APPS.map(({ scheme }) =>
      invoke<boolean>("is_scheme_supported", { scheme }),
    ),
  );
  return APPS.filter((_, index) => installed[index]);
}
