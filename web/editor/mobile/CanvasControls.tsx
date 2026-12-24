/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { Trash2 } from "lucide-react";
import { Button } from "@/editor/components/ui/button";
import { ColorRow } from "@/editor/mobile/ColorRow";
import { useTranslator } from "@/editor/translator";
import type { EditorState } from "@/editor/useEditor";

/**
 * Renders the controls at the bottom of the canvas.
 *
 * - scale — switches between the actual size and the whole picture
 * - selected object — shows the button that deletes it
 * - drawing tool, text input or a selected object with a color — shows the colors
 */
export function CanvasControls({ editor }: { editor: EditorState }) {
  const { t } = useTranslator();
  const { tool, color, selected, text, view } = editor;
  const isTyping = text.textDraft !== null;
  const hasColors =
    isTyping ||
    tool !== "select" ||
    (selected !== undefined && selected.type !== "image");
  return (
    <div className="pointer-events-none absolute inset-x-2 bottom-2 flex flex-col items-center gap-2">
      {!isTyping && (
        <div className="flex w-full justify-between">
          <Button
            variant="secondary"
            aria-label={t(
              view.zoom === 1
                ? "Show the whole picture"
                : "Show the actual size",
            )}
            className="pointer-events-auto h-touch tabular-nums"
            onClick={editor.canvas.toggleSize}
          >
            {Math.round(view.zoom * 100)}%
          </Button>
          {selected && (
            <Button
              variant="secondary"
              size="icon"
              aria-label={t("Delete")}
              className="pointer-events-auto size-touch"
              onClick={editor.removeSelected}
            >
              <Trash2 />
            </Button>
          )}
        </div>
      )}
      {hasColors && <ColorRow color={color} onChange={editor.changeColor} />}
    </div>
  );
}
