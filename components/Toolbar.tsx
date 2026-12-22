"use client";

/**
 * @see https://tailwindcss.com/docs/flex-wrap
 * @see https://react.dev/reference/react/useSyncExternalStore
 * @see https://react.dev/reference/react-dom/flushSync
 * @see https://lucide.dev/guide/packages/lucide-react
 * @see https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code
 */
import { type ReactNode, useEffect, useRef, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import {
  Circle,
  Minus,
  MousePointer2,
  MoveUpRight,
  Pencil,
  Save,
  Square,
  Type,
} from "lucide-react";
import { COLORS } from "@/lib/colors";
import type { DrawingLabels } from "@/lib/content";
import type { Tool } from "@/lib/shapes";

const TOOLS = [
  { tool: "select", Icon: MousePointer2 },
  { tool: "text", Icon: Type },
  { tool: "pen", Icon: Pencil },
  { tool: "arrow", Icon: MoveUpRight },
  { tool: "line", Icon: Minus },
  { tool: "rectangle", Icon: Square },
  { tool: "ellipse", Icon: Circle },
] as const;

/** Styles of a button with an icon. */
const BUTTON_CLASS =
  "grid size-8 place-items-center rounded-lg outline-none hover:bg-neutral-950/10 focus-visible:ring-2 focus-visible:ring-neutral-950 aria-pressed:bg-neutral-950 aria-pressed:text-orange-50";

/** Tells whether the page is opened on a Mac. */
function useIsMac() {
  return useSyncExternalStore(
    () => () => {},
    () => navigator.userAgent.includes("Macintosh"),
    () => false,
  );
}

/**
 * Renders a toolbar button with a caption.
 *
 * - shows the button
 * - shows the caption below it if there is one
 */
function WithCaption({
  caption,
  children,
}: {
  caption: string | false;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-8 flex-col items-center gap-0.5">
      <div className="flex h-8 items-center">{children}</div>
      {caption && (
        <span className="font-heading text-xs leading-none text-neutral-600">
          {caption}
        </span>
      )}
    </div>
  );
}

type ToolbarProps = {
  tool: Tool;
  color: string;
  labels: DrawingLabels;
  onToolChange: (tool: Tool) => void;
  onColorChange: (color: string) => void;
  onSave: () => void;
};

/**
 * Renders the drawing toolbar.
 *
 * - shows a button that saves the page as a picture
 * - shows a button for each tool and highlights the active one
 * - shows a button for each color and highlights the active one
 * - on a Mac — activates tools and colors and saves the page with keyboard shortcuts
 */
export function Toolbar({
  tool: activeTool,
  color,
  labels,
  onToolChange,
  onColorChange,
  onSave,
}: ToolbarProps) {
  const isMac = useIsMac();
  const saveButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isMac) {
      return;
    }
    /**
     * Performs the action that matches the pressed shortcut.
     *
     * - Control+S — finishes the text input and presses the save button
     * - reads the position from the digit key
     * - Control — finishes the text input and activates the tool
     * - Alt — activates the color
     */
    function handleKeyDown(event: KeyboardEvent) {
      if (
        event.code === "KeyS" &&
        event.ctrlKey &&
        !event.altKey &&
        !event.metaKey &&
        !event.shiftKey
      ) {
        event.preventDefault();
        if (!event.repeat) {
          flushSync(() =>
            (document.activeElement as HTMLElement | null)?.blur(),
          );
          saveButtonRef.current?.click();
        }
        return;
      }
      const digit = /^Digit([1-9])$/.exec(event.code)?.[1];
      if (!digit || event.metaKey || event.shiftKey) {
        return;
      }
      const index = Number(digit) - 1;
      if (event.ctrlKey && !event.altKey && TOOLS[index]) {
        event.preventDefault();
        (document.activeElement as HTMLElement | null)?.blur();
        onToolChange(TOOLS[index].tool);
      }
      if (event.altKey && !event.ctrlKey && COLORS[index]) {
        event.preventDefault();
        onColorChange(COLORS[index].value);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMac, onToolChange, onColorChange]);

  return (
    <div
      role="toolbar"
      aria-label={labels.toolbar}
      onPointerDown={(event) => event.stopPropagation()}
      className="relative z-20 order-last flex w-full flex-wrap items-start justify-center gap-1 p-1 lg:order-none lg:min-h-14 lg:w-auto lg:flex-nowrap"
    >
      <div className="mr-3">
        <WithCaption caption={isMac && "⌃S"}>
          <button
            ref={saveButtonRef}
            type="button"
            title={labels.save}
            aria-label={labels.save}
            onClick={onSave}
            className={BUTTON_CLASS}
          >
            <Save className="size-4" />
          </button>
        </WithCaption>
      </div>
      {TOOLS.map(({ tool, Icon }, index) => (
        <WithCaption key={tool} caption={isMac && `⌃${index + 1}`}>
          <button
            type="button"
            title={labels.tools[tool]}
            aria-label={labels.tools[tool]}
            aria-pressed={tool === activeTool}
            onClick={() => onToolChange(tool)}
            className={BUTTON_CLASS}
          >
            <Icon className="size-4" />
          </button>
        </WithCaption>
      ))}
      <div
        role="group"
        aria-label={labels.color}
        className="flex gap-1 sm:ml-3"
      >
        {COLORS.map(({ value, name }, index) => (
          <WithCaption key={value} caption={isMac && `⌥${index + 1}`}>
            <button
              type="button"
              title={labels.colors[name]}
              aria-label={labels.colors[name]}
              aria-pressed={value === color}
              onClick={() => onColorChange(value)}
              className="size-6 rounded-full border border-neutral-950/25 ring-neutral-950 ring-offset-2 ring-offset-orange-50 outline-none focus-visible:ring-2 aria-pressed:ring-2"
              style={{ backgroundColor: value }}
            />
          </WithCaption>
        ))}
      </div>
    </div>
  );
}
