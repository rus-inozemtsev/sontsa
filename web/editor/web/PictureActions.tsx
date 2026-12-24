/**
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code
 */
import { useEffect, useEffectEvent } from "react";
import { Camera, FolderOpen } from "lucide-react";
import { Button } from "@/editor/components/ui/button";
import { isCommandHeld } from "@/editor/platform";
import { canCapture, captureScreen, chooseFiles } from "@/editor/web/pictures";
import { CAPTURE_KEYS, OPEN_KEYS } from "@/editor/web/shortcuts";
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
 * Renders the buttons that capture the screen and open an image file.
 *
 * - hides the capture if the browser does not have it
 * - C — captures the screen
 * - Command or Control with O — opens a file
 */
export function PictureActions({ isWide }: { isWide: boolean }) {
  const { t } = useTranslator();
  const hasCapture = canCapture();

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.shiftKey || event.altKey || event.repeat || isBusy(event)) {
      return;
    }
    if (event.code === "KeyO" && isCommandHeld(event)) {
      event.preventDefault();
      chooseFiles();
    } else if (
      event.code === "KeyC" &&
      !event.metaKey &&
      !event.ctrlKey &&
      hasCapture
    ) {
      event.preventDefault();
      captureScreen();
    }
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  const actions = [
    ...(hasCapture
      ? [
          {
            label: t("Capture"),
            title: `${t("Capture the screen")} ${CAPTURE_KEYS}`,
            Icon: Camera,
            run: captureScreen,
          },
        ]
      : []),
    {
      label: t("Open"),
      title: `${t("Open an image")} ${OPEN_KEYS}`,
      Icon: FolderOpen,
      run: chooseFiles,
    },
  ];

  return (
    <div
      className={`flex shrink-0 gap-1 px-1 pb-1 ${isWide ? "" : "flex-col items-center handheld:flex-row handheld:pb-0"}`}
    >
      {actions.map(({ label, title, Icon, run }) => (
        <Button
          key={label}
          variant="secondary"
          size={isWide ? "default" : "icon"}
          title={title}
          aria-label={title}
          className={isWide ? "flex-1" : ""}
          onClick={run}
        >
          <Icon />
          {isWide && label}
        </Button>
      ))}
    </div>
  );
}
