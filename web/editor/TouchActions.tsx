/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { Redo2, Trash2, Undo2 } from "lucide-react";
import { Button } from "@/editor/components/ui/button";
import { useTranslator } from "@/editor/translator";

type TouchActionsProps = {
  canUndo: boolean;
  canRedo: boolean;
  /** Tells whether there is an object to delete. */
  canDelete: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onDelete: () => void;
};

/** Renders the buttons that undo, redo and delete on a touch screen, which has no keyboard shortcuts. */
export function TouchActions({
  canUndo,
  canRedo,
  canDelete,
  onUndo,
  onRedo,
  onDelete,
}: TouchActionsProps) {
  const { t } = useTranslator();
  const actions = [
    { label: t("Undo a change"), Icon: Undo2, can: canUndo, run: onUndo },
    { label: t("Redo a change"), Icon: Redo2, can: canRedo, run: onRedo },
    { label: t("Delete"), Icon: Trash2, can: canDelete, run: onDelete },
  ];
  return (
    <div className="hidden gap-2 pointer-coarse:flex">
      {actions.map(({ label, Icon, can, run }) => (
        <Button
          key={label}
          variant="secondary"
          size="icon"
          title={label}
          aria-label={label}
          disabled={!can}
          onClick={run}
        >
          <Icon />
        </Button>
      ))}
    </div>
  );
}
