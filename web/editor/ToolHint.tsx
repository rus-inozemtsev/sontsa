import type { ReactElement } from "react";
import { getHost } from "@/editor/host";
import { WithTooltip } from "@/editor/WithTooltip";

type ToolHintProps = {
  label: string;
  keys: string;
  children: ReactElement<{ title?: string }>;
};

/**
 * Shows the name and the key of a tool.
 *
 * - toolbar above the panel — shows both in the tooltip
 * - toolbar inside the panel — shows the key below the button, except on a touch screen
 */
export function ToolHint({ label, keys, children }: ToolHintProps) {
  if (getHost().hasOuterToolbar) {
    return (
      <WithTooltip label={label} keys={keys}>
        {children}
      </WithTooltip>
    );
  }
  return (
    <div className="flex min-w-8 flex-col items-center gap-1">
      <div className="flex h-9 items-center pointer-coarse:h-touch">
        <WithTooltip label={label}>{children}</WithTooltip>
      </div>
      <span className="text-xs leading-none whitespace-nowrap text-muted pointer-coarse:hidden">
        {keys}
      </span>
    </div>
  );
}
