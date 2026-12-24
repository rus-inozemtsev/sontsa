import { getHost } from "@/editor/host";
import { getTranslator, type Text } from "@/editor/translator";

/** Shows a message with the text of an error. */
export async function showError(error: unknown, title?: Text) {
  await getHost().showError(error, title && getTranslator().t(title));
}
