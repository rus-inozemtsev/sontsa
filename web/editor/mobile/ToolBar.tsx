/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { Crop } from "lucide-react";
import type { Tool } from "@/editor/shapes";
import { TOOLS } from "@/editor/tools";
import { useTranslator } from "@/editor/translator";

/** Style of a button that shares the width of the screen with the others. */
const BUTTON_CLASS =
  "flex min-w-0 flex-1 items-center justify-center text-muted outline-none focus-visible:ring-3 focus-visible:ring-foreground/30 focus-visible:ring-inset disabled:opacity-50 aria-pressed:text-foreground";

/** Style of the area around an icon, which marks the active tool. */
const ICON_CLASS =
  "flex size-9 items-center justify-center rounded-control border border-transparent group-aria-pressed:border-field group-aria-pressed:bg-selected [&_svg]:size-5";

type ToolBarProps = {
  tool: Tool;
  canCrop: boolean;
  onToolChange: (tool: Tool) => void;
  onCrop: () => void;
};

/** Renders the tools at the bottom of the screen. */
export function ToolBar({
  tool: activeTool,
  canCrop,
  onToolChange,
  onCrop,
}: ToolBarProps) {
  const { t } = useTranslator();
  return (
    <div
      role="toolbar"
      aria-label={t("Drawing tools")}
      className="flex h-14 shrink-0"
    >
      {TOOLS.map(({ tool, label, Icon }) => (
        <button
          key={tool}
          type="button"
          aria-label={t(label)}
          aria-pressed={tool === activeTool}
          className={`group ${BUTTON_CLASS}`}
          onClick={() => onToolChange(tool)}
        >
          <span className={ICON_CLASS}>
            <Icon />
          </span>
        </button>
      ))}
      <button
        type="button"
        aria-label={t("Crop the image")}
        disabled={!canCrop}
        className={BUTTON_CLASS}
        onClick={onCrop}
      >
        <span className={ICON_CLASS}>
          <Crop />
        </span>
      </button>
    </div>
  );
}
