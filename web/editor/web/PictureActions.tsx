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
import { WithTooltip } from "@/editor/WithTooltip";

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
  const label = t("Open an image");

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
    <WithTooltip label={label} keys={OPEN_KEYS} side="right">
      <Button
        variant="secondary"
        size={isWide ? "default" : "icon"}
        aria-label={label}
        className={
          isWide
            ? "w-full"
            : "mt-0.5 size-8 self-center pointer-coarse:size-touch"
        }
        onClick={chooseFiles}
      >
        <FolderOpen />
        {isWide && t("Open")}
      </Button>
    </WithTooltip>
  );
}
