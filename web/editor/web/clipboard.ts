/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Navigator/clipboard
 * @see https://developer.mozilla.org/en-US/docs/Web/Security/Secure_Contexts
 */
import { getTranslator } from "@/editor/translator";

/** Returns the clipboard, or throws an error if the browser does not provide it on this page. */
export function getClipboard() {
  const clipboard = navigator.clipboard as Clipboard | undefined;
  if (!clipboard) {
    throw new Error(
      getTranslator().t("The clipboard works only over a secure connection"),
    );
  }
  return clipboard;
}
