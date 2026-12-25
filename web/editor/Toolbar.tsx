/**
 * @see https://ui.shadcn.com/docs/components/button
 * @see https://lucide.dev/guide/packages/lucide-react
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code
 */
import {
  type ReactNode,
  type Ref,
  useEffect,
  useEffectEvent,
  useRef,
} from "react";
import { Copy, Crop, Plus, Save } from "lucide-react";
import {
  ActionButton,
  CAPTION_CLASS,
  OUTER_ICON_CLASS,
} from "@/editor/ActionButton";
import { ColorPicker } from "@/editor/ColorPicker";
import { ColorSwatches } from "@/editor/ColorSwatches";
import { COLORS } from "@/editor/colors";
import { Button } from "@/editor/components/ui/button";
import { getHost, type ShareApp } from "@/editor/host";
import { IS_MAC, isCommandHeld } from "@/editor/platform";
import { ShareButton } from "@/editor/ShareButton";
import { SAVE_KEYS } from "@/editor/shortcuts";
import { finishTextInput } from "@/editor/textInput";
import { ToolHint } from "@/editor/ToolHint";
import { TOOLS } from "@/editor/tools";
import type { Tool } from "@/editor/shapes";
import { useTranslator } from "@/editor/translator";
import { WithTooltip } from "@/editor/WithTooltip";

/** Label of the modifier key that activates tools. */
const TOOL_MODIFIER = IS_MAC ? "⌃" : "Ctrl+";

/** Longest time between two presses of a double press, in milliseconds. */
const DOUBLE_PRESS_INTERVAL = 500;

/** Renders a line between two groups of buttons. */
function Divider({ className }: { className: string }) {
  return (
    <div aria-hidden="true" className={`w-px shrink-0 bg-line ${className}`} />
  );
}

type ToolbarProps = {
  copyButtonRef: Ref<HTMLButtonElement>;
  tool: Tool;
  color: string;
  canCreate: boolean;
  canExport: boolean;
  canCrop: boolean;
  isCropping: boolean;
  onCreate: () => void;
  onToolChange: (tool: Tool) => void;
  onColorChange: (color: string) => void;
  onCrop: () => void;
  onSave: () => void;
  onCopy: () => Promise<void>;
  onShare: (app?: ShareApp) => Promise<void>;
  /** First button of the toolbar above the panel. */
  start: ReactNode;
  /** Last button of the toolbar. */
  end: ReactNode;
};

/**
 * Renders the header of the main panel.
 *
 * - on macOS — moves the window when its empty part is dragged
 * - shows a button for each tool and highlights the active one unless an image is being cropped
 * - shows a button that crops an image
 * - shows a button for each color and highlights the active one
 * - shows buttons that save, copy and share the picture, without captions if there is little space
 * - above the panel — starts an empty canvas, stays in one row, puts the colors into a palette and removes the gaps if there is little space
 * - activates tools and colors, crops an image, saves and shares the picture with keyboard shortcuts
 */
export function Toolbar({
  copyButtonRef,
  tool: activeTool,
  color,
  canCreate,
  canExport,
  canCrop,
  isCropping,
  onCreate,
  onToolChange,
  onColorChange,
  onCrop,
  onSave,
  onCopy,
  onShare,
  start,
  end,
}: ToolbarProps) {
  const { t } = useTranslator();
  const saveButtonRef = useRef<HTMLButtonElement>(null);
  const shareButtonRef = useRef<HTMLButtonElement>(null);
  const cropButtonRef = useRef<HTMLButtonElement>(null);
  const lastEscapeRef = useRef(-Infinity);

  /**
   * Performs the action that matches the pressed shortcut.
   *
   * - double Escape — activates the selection tool
   * - Command or Control with Shift+L — finishes the text input and presses the share button
   * - Control+S — finishes the text input and presses the save button
   * - reads the position from the digit key
   * - Control — finishes the text input and activates the tool or presses the crop button
   * - Alt — activates the color
   */
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape") {
      if (event.repeat) {
        return;
      }
      if (event.timeStamp - lastEscapeRef.current < DOUBLE_PRESS_INTERVAL) {
        onToolChange("select");
      }
      lastEscapeRef.current = event.timeStamp;
      return;
    }
    if (
      event.code === "KeyL" &&
      isCommandHeld(event) &&
      event.shiftKey &&
      !event.altKey
    ) {
      event.preventDefault();
      if (!event.repeat) {
        finishTextInput();
        shareButtonRef.current?.click();
      }
      return;
    }
    if (event.metaKey || event.shiftKey || event.ctrlKey === event.altKey) {
      return;
    }
    if (event.ctrlKey && event.code === "KeyS") {
      event.preventDefault();
      if (!event.repeat) {
        finishTextInput();
        saveButtonRef.current?.click();
      }
      return;
    }
    const digit = /^Digit([1-9])$/.exec(event.code)?.[1];
    if (!digit) {
      return;
    }
    const index = Number(digit) - 1;
    if (event.altKey) {
      if (COLORS[index]) {
        event.preventDefault();
        onColorChange(COLORS[index].value);
      }
      return;
    }
    if (index > TOOLS.length) {
      return;
    }
    event.preventDefault();
    finishTextInput();
    if (index === TOOLS.length) {
      cropButtonRef.current?.click();
    } else {
      onToolChange(TOOLS[index].tool);
    }
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  const { components, hasOuterToolbar: isOuter, newKeys } = getHost();
  const { HeaderLink } = components;

  /** Tells whether a tool is active: the crop replaces the drawing tools. */
  const isActive = (tool: Tool) => tool === activeTool && !isCropping;

  return (
    <header
      data-tauri-drag-region={IS_MAC || undefined}
      data-outer={isOuter || undefined}
      className={`group/toolbar flex shrink-0 gap-3 pb-2 ${isOuter ? `items-center ${IS_MAC ? "" : "pt-2"}` : "items-start border-b px-3 pt-2 @max-lg:flex-col-reverse"}`}
    >
      {isOuter && (
        <>
          {start}
          <Divider className="h-4" />
        </>
      )}
      <div
        data-tauri-drag-region={IS_MAC || undefined}
        role="toolbar"
        aria-label={t("Drawing tools")}
        className={`flex min-w-0 gap-x-3 ${isOuter ? "items-center" : "flex-wrap items-start gap-y-2"}`}
      >
        <div
          role="group"
          aria-label={t("Tool")}
          className={`flex gap-1 ${isOuter ? "@max-2xl:gap-0" : "@max-lg:flex-wrap"}`}
        >
          {TOOLS.map(({ tool, label, Icon }, index) => (
            <ToolHint
              key={tool}
              label={t(label)}
              keys={`${TOOL_MODIFIER}${index + 1}`}
            >
              <Button
                variant={isActive(tool) ? "selected" : "quiet"}
                size="icon"
                aria-label={t(label)}
                aria-pressed={isActive(tool)}
                onClick={() => onToolChange(tool)}
              >
                <Icon />
              </Button>
            </ToolHint>
          ))}
          <ToolHint
            label={t("Crop the image")}
            keys={`${TOOL_MODIFIER}${TOOLS.length + 1}`}
          >
            <Button
              ref={cropButtonRef}
              variant={isCropping ? "selected" : "quiet"}
              size="icon"
              aria-label={t("Crop the image")}
              aria-pressed={isCropping}
              disabled={!canCrop}
              focusableWhenDisabled={isOuter}
              onClick={onCrop}
            >
              <Crop />
            </Button>
          </ToolHint>
        </div>
        <Divider
          className={isOuter ? "h-4 @max-4xl:hidden" : "h-8 @max-4xl:hidden"}
        />
        <ColorSwatches
          color={color}
          onChange={onColorChange}
          className={`flex gap-1 ${isOuter ? "items-center @max-4xl:hidden" : "@max-lg:flex-wrap"}`}
        />
        {isOuter && (
          <div className="@4xl:hidden">
            <ColorPicker color={color} onChange={onColorChange} />
          </div>
        )}
      </div>
      <div
        className={`ml-auto flex shrink-0 items-center gap-1 ${isOuter ? "@max-2xl:gap-0" : ""}`}
      >
        {HeaderLink && <HeaderLink />}
        {isOuter && (
          <WithTooltip label={t("New canvas")} keys={newKeys}>
            <Button
              variant="quiet"
              aria-label={t("New canvas")}
              disabled={!canCreate}
              focusableWhenDisabled
              className={OUTER_ICON_CLASS}
              onClick={onCreate}
            >
              <Plus />
              <span data-caption className={CAPTION_CLASS}>
                {t("New canvas")}
              </span>
            </Button>
          </WithTooltip>
        )}
        <WithTooltip label={t("Save as PNG")} keys={SAVE_KEYS}>
          <Button
            ref={saveButtonRef}
            variant="quiet"
            aria-label={t("Save as PNG")}
            disabled={!canExport}
            focusableWhenDisabled={isOuter}
            className={OUTER_ICON_CLASS}
            onClick={onSave}
          >
            <Save />
            <span data-caption className={CAPTION_CLASS}>
              {t("Save")}
            </span>
          </Button>
        </WithTooltip>
        <ActionButton
          ref={copyButtonRef}
          caption={t("Copy")}
          label={t("Copy the picture")}
          Icon={Copy}
          disabled={!canExport}
          action={{ doneCaption: "Copied", run: onCopy }}
        />
        <ShareButton
          ref={shareButtonRef}
          disabled={!canExport}
          onShare={onShare}
        />
        {end}
      </div>
    </header>
  );
}
