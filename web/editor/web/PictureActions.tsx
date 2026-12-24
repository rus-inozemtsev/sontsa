/**
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code
 */
import { useEffect, useEffectEvent } from "react";
import { FolderOpen } from "lucide-react";
import { Button } from "@/editor/components/ui/button";
import { isCommandHeld } from "@/editor/platform";
import { chooseFiles } from "@/editor/web/pictures";
import { OPEN_KEYS } from "@/editor/web/shortcuts";
import { useTranslator } from "@/editor/translator";

/** Tells whether a pressed key belongs to a text field or to an open dialog. */
function isBusy({ target }: KeyboardEvent) {
  return (
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLInputElement ||
    document.querySelector("[role=dialog]") !== null
  );
}

/**
 * Renders the button that opens an image file.
 *
 * - Command or Control with O — opens a file
 */
export function PictureActions({ isWide }: { isWide: boolean }) {
  const { t } = useTranslator();
  const title = `${t("Open an image")} ${OPEN_KEYS}`;

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (
      event.code === "KeyO" &&
      isCommandHeld(event) &&
      !event.shiftKey &&
      !event.altKey &&
      !event.repeat &&
      !isBusy(event)
    ) {
      event.preventDefault();
      chooseFiles();
    }
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  return (
    <div
      className={`flex shrink-0 px-1 pb-1 ${isWide ? "" : "justify-center"}`}
    >
      <Button
        variant="secondary"
        size={isWide ? "default" : "icon"}
        title={title}
        aria-label={title}
        className={isWide ? "flex-1" : ""}
        onClick={chooseFiles}
      >
        <FolderOpen />
        {isWide && t("Open")}
      </Button>
    </div>
  );
}
