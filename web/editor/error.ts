import { getHost } from "@/editor/host";

/** Shows a message with the text of an error. */
export async function showError(error: unknown, title?: string) {
  await getHost().showError(error, title);
}
