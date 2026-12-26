/**
 * @see https://lucide.dev/guide/packages/lucide-react
 * @see https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role
 * @see https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/alert_role
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion
 */
import { TriangleAlert } from "lucide-react";
import { Button } from "@/editor/components/ui/button";
import { Key } from "@/editor/Key";

type ScrollStripProps = {
  isTooFast: boolean;
  doneKeys: string;
  onCancel: () => void;
  onDone: () => void;
};

/**
 * Renders the strip that is shown while a window is scrolled and captured.
 *
 * - marks the running capture with a dot and asks to scroll the window
 * - after a scroll that is too fast — asks to scroll back
 * - shows the global shortcut of the capture on the button that ends it
 */
export function ScrollStrip({
  isTooFast,
  doneKeys,
  onCancel,
  onDone,
}: ScrollStripProps) {
  return (
    <div className="flex h-full items-center gap-2 bg-background pr-2 pl-4 text-sm text-foreground select-none">
      <p
        role={isTooFast ? "alert" : "status"}
        className="mr-auto flex items-center gap-2"
      >
        <span className="flex size-4 shrink-0 items-center justify-center">
          {isTooFast ? (
            <TriangleAlert aria-hidden className="size-4 text-danger" />
          ) : (
            <span className="size-2 rounded-full bg-brand-text motion-safe:animate-pulse" />
          )}
        </span>
        {isTooFast ? (
          <span className="text-danger">Too fast. Scroll back a little.</span>
        ) : (
          "Scroll the window"
        )}
      </p>
      <Button variant="quiet" onClick={onCancel}>
        Cancel
      </Button>
      <Button variant="primary" onClick={onDone}>
        Done {doneKeys && <Key>{doneKeys}</Key>}
      </Button>
    </div>
  );
}
