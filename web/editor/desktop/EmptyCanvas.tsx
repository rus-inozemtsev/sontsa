import { useSettings } from "@/editor/desktop/settings";
import { CAPTURE_ACTIONS, getGlobalHints } from "@/editor/desktop/shortcuts";
import { EmptyHint } from "@/editor/EmptyHint";
import { PASTE_SHORTCUT } from "@/editor/shortcuts";

/** Renders the hint of an empty canvas with the global shortcuts that take screenshots. */
export function EmptyCanvas() {
  const { shortcuts } = useSettings();
  return (
    <EmptyHint
      hints={[PASTE_SHORTCUT, ...getGlobalHints(shortcuts, CAPTURE_ACTIONS)]}
    />
  );
}
