/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { ClipboardPaste, FolderOpen } from "lucide-react";
import { Button } from "@/editor/components/ui/button";
import { Mark } from "@/editor/Mark";
import { useTranslator } from "@/editor/translator";
import { chooseFiles, pasteImages } from "@/editor/web/pictures";

/** Renders the buttons that open and paste an image on the empty canvas. */
export function StartHint() {
  const { t } = useTranslator();
  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-6 p-6 select-none">
      <Mark className="size-20 shrink-0 text-mark landscape:hidden" />
      <h1 className="text-xl font-semibold tracking-tight">
        {t("Add an image")}
      </h1>
      <div className="pointer-events-auto flex w-full max-w-64 flex-col gap-3">
        <Button variant="primary" className="h-touch" onClick={chooseFiles}>
          <FolderOpen />
          {t("Open an image")}
        </Button>
        <Button variant="secondary" className="h-touch" onClick={pasteImages}>
          <ClipboardPaste />
          {t("Paste")}
        </Button>
      </div>
    </div>
  );
}
