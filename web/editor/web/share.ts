/**
 * @see https://core.telegram.org/widgets/share#custom-buttons
 * @see https://faq.whatsapp.com/5913398998672934
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/open
 */
import type { ShareApp } from "@/editor/host";
import { uploadPicture } from "@/editor/share";
import { getTranslator } from "@/editor/translator";

/**
 * Shares a picture through the page of an app.
 *
 * - opens an empty tab at once, since the browser blocks a tab that opens later
 * - uploads the picture and opens the page of the app with the link
 * - if it fails — closes the tab
 * - returns the link
 */
async function shareLink(
  picture: Promise<ArrayBuffer>,
  getPageUrl: (parameter: string) => string,
) {
  const tab = window.open("", "_blank");
  if (!tab) {
    throw new Error(
      getTranslator().t(
        "The browser has blocked the new tab. Allow it and retry.",
      ),
    );
  }
  tab.opener = null;
  try {
    const shared = await uploadPicture(await picture);
    tab.location.replace(getPageUrl(encodeURIComponent(shared.link)));
    return shared;
  } catch (error) {
    tab.close();
    throw error;
  }
}

/** Apps that receive a link through their pages. */
export const WEB_APPS: ShareApp[] = [
  {
    name: "Telegram",
    doneCaption: "Opened",
    share: (picture) =>
      shareLink(picture, (link) => `https://t.me/share/url?url=${link}`),
  },
  {
    name: "WhatsApp",
    doneCaption: "Opened",
    share: (picture) =>
      shareLink(picture, (link) => `https://wa.me/?text=${link}`),
  },
];
