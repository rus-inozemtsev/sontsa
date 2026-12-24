import { EmptyHint } from "@/editor/EmptyHint";
import { PASTE_SHORTCUT } from "@/editor/shortcuts";
import { MainAction } from "@/editor/web/MainAction";
import { getPictureShortcuts, SYSTEM_CAPTURE } from "@/editor/web/shortcuts";

/** Renders the hint of an empty canvas with the main button and the other ways to add an image in the browser. */
export function EmptyCanvas() {
  return (
    <EmptyHint
      action={<MainAction />}
      hints={[
        ...SYSTEM_CAPTURE,
        PASTE_SHORTCUT,
        ...getPictureShortcuts().slice(1),
      ]}
    />
  );
}
