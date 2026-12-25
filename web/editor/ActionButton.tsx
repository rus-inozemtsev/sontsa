/**
 * @see https://tailwindcss.com/docs/responsive-design#container-queries
 * @see https://react.dev/reference/react/useEffect
 * @see https://react.dev/reference/react-dom/components/common
 * @see https://lucide.dev/guide/packages/lucide-react
 * @see https://base-ui.com/react/components/menu#positioner
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/@media/pointer
 */
import { type Ref, useEffect, useState } from "react";
import { Menu } from "@base-ui/react/menu";
import { Check, LoaderCircle, type LucideIcon } from "lucide-react";
import { Button } from "@/editor/components/ui/button";
import { showError } from "@/editor/error";
import { Key } from "@/editor/Key";
import { type Text, useTranslator } from "@/editor/translator";
import { WithTooltip } from "@/editor/WithTooltip";

/** Time during which the button shows the result, in milliseconds. */
const DONE_DURATION = 2000;

/** Time after which the menu closes when the pointer leaves it, in milliseconds. */
const MENU_CLOSE_DELAY = 150;

/** Styles of a button that becomes square without its caption. */
export const ICON_CLASS =
  "@max-6xl/editor:w-control @max-6xl/editor:p-0 @max-2xl/actions:group-data-long/toolbar:w-control @max-2xl/actions:group-data-long/toolbar:p-0 pointer-coarse:min-w-touch";

/** Styles of a caption that the toolbar hides if there is little space. */
export const CAPTION_CLASS =
  "@max-6xl/editor:hidden @max-2xl/actions:group-data-long/toolbar:hidden";

/** Asynchronous action and the caption that shows its result. Without the caption the result is not shown. */
type Action = { doneCaption?: Text; run: () => Promise<void> };

/** Action in the menu of a button. */
type MenuAction = Action & { name: string; keys?: string; disabled?: boolean };

type ActionButtonProps = {
  ref?: Ref<HTMLButtonElement>;
  caption: string;
  label: string;
  /** Label of the shortcut that presses the button. */
  keys?: string;
  Icon: LucideIcon;
  disabled: boolean;
  /** Hides the caption, so that only the icon shows the result. */
  isCompact?: boolean;
} & (
  | { action: Action; menu?: MenuAction[] }
  /** Without a main action a press opens the menu. */
  | { action?: undefined; menu: MenuAction[] }
);

/**
 * Renders a button that runs an asynchronous action.
 *
 * - runs the action and shows its progress
 * - if the action succeeds — shows the result for a limited time
 * - if the action fails — shows a message with the error
 * - if there is a menu — opens it on hover or with the arrow keys, on a touch screen or without a main action — with a press
 */
export function ActionButton({
  ref,
  caption,
  label,
  keys,
  Icon,
  disabled,
  isCompact = false,
  action,
  menu = [],
}: ActionButtonProps) {
  const { t } = useTranslator();
  const [isRunning, setIsRunning] = useState(false);
  const [doneCaption, setDoneCaption] = useState<Text | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    if (doneCaption === null) {
      return;
    }
    const timer = setTimeout(() => setDoneCaption(null), DONE_DURATION);
    return () => clearTimeout(timer);
  }, [doneCaption]);

  /** Runs an action and shows its result. */
  async function run(selected: Action) {
    setIsMenuOpen(false);
    setDoneCaption(null);
    setIsRunning(true);
    try {
      await selected.run();
      setDoneCaption(selected.doneCaption ?? null);
    } catch (error) {
      await showError(error instanceof Error ? error.message : error);
    } finally {
      setIsRunning(false);
    }
  }

  /** Runs the main action. Opens the menu on a touch screen or if there is no main action. */
  function handleClick() {
    const isMenuFirst =
      menu.length > 0 && matchMedia("(pointer: coarse)").matches;
    if (action && !isMenuFirst) {
      run(action);
    } else {
      setIsMenuOpen(!isMenuOpen);
    }
  }

  let icon = <Icon />;
  if (isRunning) {
    icon = <LoaderCircle className="animate-spin" />;
  } else if (doneCaption !== null) {
    icon = <Check />;
  }

  const button = (
    <Button
      ref={ref}
      variant="quiet"
      aria-label={label}
      disabled={disabled || isRunning}
      className={isCompact ? "size-touch [&_svg]:size-5" : ICON_CLASS}
      onClick={handleClick}
    >
      {icon}
      <span
        data-caption
        role={isCompact ? "status" : undefined}
        className={isCompact ? "sr-only" : CAPTION_CLASS}
      >
        {doneCaption === null ? caption : t(doneCaption)}
      </span>
    </Button>
  );

  if (menu.length === 0) {
    return (
      <WithTooltip label={label} keys={keys}>
        {button}
      </WithTooltip>
    );
  }
  return (
    <Menu.Root
      modal={false}
      open={isMenuOpen}
      onOpenChange={(isOpen, { reason }) => {
        if (reason !== "trigger-press") {
          setIsMenuOpen(isOpen);
        }
      }}
    >
      <Menu.Trigger
        openOnHover
        closeDelay={MENU_CLOSE_DELAY}
        disabled={disabled || isRunning}
        render={button}
      />
      <Menu.Portal>
        <Menu.Positioner
          sideOffset={4}
          align="end"
          className="z-10 data-anchor-hidden:invisible"
        >
          <Menu.Popup className="ui-menu outline-none">
            {menu.map((item) => (
              <Menu.Item
                key={item.name}
                disabled={item.disabled}
                onClick={() => run(item)}
                className="ui-menu-item outline-none select-none data-highlighted:bg-hover"
              >
                {item.name}
                {item.keys && (
                  <span className="ml-auto pl-4">
                    <Key>{item.keys}</Key>
                  </span>
                )}
              </Menu.Item>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
