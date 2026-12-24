import { EmptyHint } from "@/editor/EmptyHint";
import { getPasteShortcut } from "@/editor/shortcuts";
import { MainAction } from "@/editor/web/MainAction";
import { getPictureShortcuts, getSystemCapture } from "@/editor/web/shortcuts";
import { useTranslator } from "@/editor/translator";

/** Renders the hint of an empty canvas with the main button and the other ways to add an image in the browser. */
export function EmptyCanvas() {
  const translator = useTranslator();
  return (
    <EmptyHint
      action={<MainAction />}
      hints={[
        ...getSystemCapture(translator),
        getPasteShortcut(translator),
        ...getPictureShortcuts(translator).slice(1),
      ]}
    />
  );
}
