/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { FolderOpen } from "lucide-react";
import { Button } from "@/editor/components/ui/button";
import { Key } from "@/editor/Key";
import { useTranslator } from "@/editor/translator";
import { chooseFiles } from "@/editor/web/pictures";
import { OPEN_KEYS } from "@/editor/web/shortcuts";

/** Renders the main button of the empty canvas, which opens an image. */
export function MainAction() {
  const { t } = useTranslator();
  return (
    <Button variant="primary" onClick={chooseFiles}>
      <FolderOpen />
      {t("Open an image")} <Key isHint>{OPEN_KEYS}</Key>
    </Button>
  );
}
