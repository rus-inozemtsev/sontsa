/**
 * @see https://base-ui.com/react/components/tooltip
 * @see https://react.dev/reference/react/cloneElement
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/getClientRects
 */
import { cloneElement, type ReactElement } from "react";
import { Tooltip } from "@base-ui/react/tooltip";
import { getHost } from "@/editor/host";
import { Key } from "@/editor/Key";

/** Time after which the tooltip appears under the pointer, in milliseconds. */
const DELAY = 400;

/** Distance from the button and from the edges of the window, in pixels. */
const OFFSET = 4;

type WithTooltipProps = {
  label: string;
  keys?: string;
  /** Edge of the button next to which the tooltip appears. */
  side?: "bottom" | "right";
  /** Turns the tooltip off, because the button shows its name. */
  isNamed?: boolean;
  children: ReactElement<{ title?: string; disabled?: boolean }>;
};

/**
 * Names a button that shows only an icon.
 *
 * - toolbar inside the panel or a disabled button — uses the tooltip of the system
 * - toolbar above the panel — shows the name and the key of the button after a delay, and at once when the keyboard moves the focus to it
 * - keeps the tooltip closed while the button shows its caption
 * - Escape — closes the tooltip and reaches the editor
 */
export function WithTooltip({
  label,
  keys,
  side = "bottom",
  isNamed = false,
  children,
}: WithTooltipProps) {
  const title = keys ? `${label} ${keys}` : label;
  if (!getHost().hasOuterToolbar) {
    return cloneElement(children, { title: isNamed ? undefined : title });
  }
  const isDisabled = children.props.disabled === true;
  return (
    <Tooltip.Root
      disabled={isNamed || isDisabled}
      disableHoverablePopup
      onOpenChange={(isOpen, details) => {
        const caption = details.trigger?.querySelector("[data-caption]");
        if (isOpen && caption && caption.getClientRects().length > 0) {
          details.cancel();
        }
        if (details.reason === "escape-key") {
          details.allowPropagation();
        }
      }}
    >
      <Tooltip.Trigger
        delay={DELAY}
        render={isDisabled ? cloneElement(children, { title }) : children}
      />
      <Tooltip.Portal>
        <Tooltip.Positioner
          side={side}
          sideOffset={OFFSET}
          collisionPadding={OFFSET}
          className="pointer-events-none z-20"
        >
          <Tooltip.Popup className="flex items-center gap-2 rounded-control border bg-surface px-2 py-1 text-xs whitespace-nowrap">
            {label}
            {keys && <Key>{keys}</Key>}
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
