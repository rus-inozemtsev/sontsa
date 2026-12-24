/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Event/stopImmediatePropagation
 */
import { useEffect } from "react";
import { Mark } from "@/editor/Mark";
import { useTranslator } from "@/editor/translator";

/** Media query of a window that is too narrow for the editor. Matches the `sm` breakpoint of the styles. */
const NARROW_WINDOW = "(width < 40rem)";

/** Events that change the picture without a press on the page. */
const EVENTS = ["keydown", "paste", "drop"] as const;

/** Keeps an event away from the editor if the window is too narrow. */
function blockEvent(event: Event) {
  if (!matchMedia(NARROW_WINDOW).matches) {
    return;
  }
  event.stopImmediatePropagation();
  if (event.type === "drop") {
    event.preventDefault();
  }
}

/**
 * Covers the editor in a window that is too narrow for it.
 *
 * - asks to widen the window
 * - keeps the editor with its unfinished work below the message
 * - rendered before the editor, so that its listeners run first
 * - keeps the keyboard and new images away from the covered editor
 */
export function NarrowWindow() {
  const { t } = useTranslator();

  useEffect(() => {
    for (const name of EVENTS) {
      window.addEventListener(name, blockEvent, { capture: true });
    }
    return () => {
      for (const name of EVENTS) {
        window.removeEventListener(name, blockEvent, { capture: true });
      }
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 hidden flex-col items-center justify-center gap-6 bg-background p-6 text-center max-sm:flex">
      <Mark className="size-16 text-mark" />
      <p role="status" className="text-xl font-semibold text-balance">
        {t("Widen the browser window")}
      </p>
    </div>
  );
}
