/**
 * @see https://base-ui.com/react/components/dialog
 * @see https://react.dev/reference/react/useEffectEvent
 */
import {
  type ReactNode,
  type RefObject,
  useEffect,
  useEffectEvent,
  useRef,
} from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Button } from "@/editor/components/ui/button";
import { useTranslator } from "@/editor/translator";

/** State of a dialog and the element that receives the focus after the dialog closes. */
export type DialogState = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  returnFocusRef: RefObject<HTMLElement | null>;
};

type WindowDialogProps = DialogState & {
  title: string;
  isWide?: boolean;
  isShortcut?: (event: KeyboardEvent) => boolean;
  buttons?: ReactNode;
  /** Element that receives the focus when the dialog opens. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  children: ReactNode;
};

/**
 * Renders a dialog in the center of the window.
 *
 * - opens or closes the dialog with a shortcut
 * - ignores the shortcut while another dialog is open
 * - shows the given buttons and moves the focus to the given element or to the first of them
 * - without the given buttons — shows the one that closes the dialog and moves the focus to the dialog
 * - keeps the keyboard events of the open dialog away from the editor
 */
export function WindowDialog({
  title,
  isOpen,
  onOpenChange,
  returnFocusRef,
  isWide = false,
  isShortcut,
  buttons,
  initialFocusRef,
  children,
}: WindowDialogProps) {
  const { t } = useTranslator();
  const popupRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (!isShortcut?.(event)) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    if (!event.repeat && (isOpen || !document.querySelector(".ui-dialog"))) {
      onOpenChange(!isOpen);
    }
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleKeyDown(event);
    window.addEventListener("keydown", listener, { capture: true });
    return () =>
      window.removeEventListener("keydown", listener, { capture: true });
  }, []);

  return (
    <Dialog.Root open={isOpen} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-20 bg-shade" />
        <Dialog.Popup
          ref={popupRef}
          initialFocus={initialFocusRef ?? (buttons ? undefined : popupRef)}
          finalFocus={returnFocusRef}
          onKeyDown={(event) => {
            if (event.key !== "Escape") {
              event.stopPropagation();
            }
          }}
          className={`ui-dialog fixed inset-0 z-20 h-fit outline-none ${isWide ? "ui-dialog-wide" : ""}`}
        >
          <Dialog.Title className="ui-dialog-title">{title}</Dialog.Title>
          {children}
          <div className="ui-dialog-buttons">
            {buttons ?? (
              <Dialog.Close
                render={<Button variant="primary">{t("Done")}</Button>}
              />
            )}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
