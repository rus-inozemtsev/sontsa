/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { type RefObject, useRef } from "react";
import { Copy, Download, Images, Plus, Redo2, Undo2 } from "lucide-react";
import { ActionButton } from "@/editor/ActionButton";
import { IconButton } from "@/editor/mobile/IconButton";
import { copyPicture, savePicture, shareScene } from "@/editor/output";
import { ShareButton } from "@/editor/ShareButton";
import { useTranslator } from "@/editor/translator";
import type { EditorState } from "@/editor/useEditor";
import { AppMenu } from "@/editor/web/AppMenu";

type MobileHeaderProps = {
  copyButtonRef: RefObject<HTMLButtonElement | null>;
  editor: EditorState;
  isEmpty: boolean;
  onListOpen: () => void;
};

/**
 * Renders the header of the editor for phones.
 *
 * - opens the list of the pictures
 * - empty canvas — shows the menu
 * - otherwise — starts a new canvas, undoes and redoes the changes, saves, copies and shares the picture
 */
export function MobileHeader({
  copyButtonRef,
  editor,
  isEmpty,
  onListOpen,
}: MobileHeaderProps) {
  const { t } = useTranslator();
  const shareButtonRef = useRef<HTMLButtonElement>(null);
  const { shapes, scene, history, isChanging } = editor;
  const canExport = shapes.length > 0;
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b px-1">
      <IconButton
        label={t("Recent pictures")}
        Icon={Images}
        onClick={onListOpen}
      />
      {isEmpty ? (
        <AppMenu isWide={false} isPhone />
      ) : (
        <>
          <IconButton
            label={t("New canvas")}
            Icon={Plus}
            disabled={!editor.canCreate}
            onClick={editor.createPicture}
          />
          <IconButton
            label={t("Undo a change")}
            Icon={Undo2}
            disabled={!history.canUndo || isChanging}
            onClick={history.undoChange}
          />
          <IconButton
            label={t("Redo a change")}
            Icon={Redo2}
            disabled={!history.canRedo || isChanging}
            onClick={history.redoChange}
          />
          <IconButton
            label={t("Save as PNG")}
            Icon={Download}
            disabled={!canExport}
            onClick={() => savePicture(shapes)}
          />
          <ActionButton
            isCompact
            ref={copyButtonRef}
            caption={t("Copy")}
            label={t("Copy the picture")}
            Icon={Copy}
            disabled={!canExport}
            action={{ doneCaption: "Copied", run: () => copyPicture(shapes) }}
          />
          <ShareButton
            isCompact
            ref={shareButtonRef}
            disabled={!canExport}
            onShare={(app) => shareScene(scene, shapes, app)}
          />
        </>
      )}
    </header>
  );
}
