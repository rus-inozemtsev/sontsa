import { useSettings } from "@/editor/desktop/settings";
import { CAPTURE_ACTIONS, getGlobalHints } from "@/editor/desktop/shortcuts";
import { EmptyHint } from "@/editor/EmptyHint";
import { getPasteShortcut } from "@/editor/shortcuts";
import { useTranslator } from "@/editor/translator";

/** Renders the hint of an empty canvas with the global shortcuts that take screenshots. */
export function EmptyCanvas() {
  const translator = useTranslator();
  const { shortcuts } = useSettings();
  return (
    <EmptyHint
      hints={[
        getPasteShortcut(translator),
        ...getGlobalHints(shortcuts, CAPTURE_ACTIONS),
      ]}
    />
  );
}
