import { createStore } from "@/editor/store";

/** Message about an error. */
type Notice = { title?: string; text: string };

/** Message that is shown now. */
export const noticeStore = createStore<Notice | null>(null);
