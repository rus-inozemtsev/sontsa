/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { Trash2 } from "lucide-react";
import { Button } from "@/editor/components/ui/button";
import { ColorRow } from "@/editor/mobile/ColorRow";
import { IconButton } from "@/editor/mobile/IconButton";
import { useTranslator } from "@/editor/translator";
import type { EditorState } from "@/editor/useEditor";

/**
 * Renders the row between the canvas and the tools.
 *
 * - drawing tool, text input or a selected object with a color — shows the colors
 * - otherwise — shows the scale, which switches between the actual size and the whole picture
 * - selected object — shows the button that deletes it
 */
export function ControlRow({ editor }: { editor: EditorState }) {
  const { t } = useTranslator();
  const { tool, color, selected, text, view } = editor;
  const isTyping = text.textDraft !== null;
  const hasColors =
    isTyping ||
    tool !== "select" ||
    (selected !== undefined && selected.type !== "image");
  return (
    <div className="flex h-touch shrink-0 items-center justify-between border-t">
      {hasColors ? (
        <ColorRow color={color} onChange={editor.changeColor} />
      ) : (
        <Button
          variant="quiet"
          aria-label={t(
            view.zoom === 1 ? "Show the whole picture" : "Show the actual size",
          )}
          className="h-touch tabular-nums"
          onClick={editor.canvas.toggleSize}
        >
          {Math.round(view.zoom * 100)}%
        </Button>
      )}
      {selected && !isTyping && (
        <IconButton
          label={t("Delete")}
          Icon={Trash2}
          onClick={editor.removeSelected}
        />
      )}
    </div>
  );
}
