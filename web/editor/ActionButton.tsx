/**
 * @see https://react.dev/reference/react/useEffect
 * @see https://react.dev/reference/react-dom/components/common
 * @see https://lucide.dev/guide/packages/lucide-react
 * @see https://base-ui.com/react/components/menu
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/@media/pointer
 */
import { type Ref, useEffect, useState } from "react";
import { Menu } from "@base-ui/react/menu";
import { Check, LoaderCircle, type LucideIcon } from "lucide-react";
import { Button } from "@/editor/components/ui/button";
import { showError } from "@/editor/error";
import { type Text, useTranslator } from "@/editor/translator";

/** Time during which the button shows the result, in milliseconds. */
const DONE_DURATION = 2000;

/** Time after which the menu closes when the pointer leaves it, in milliseconds. */
const MENU_CLOSE_DELAY = 150;

/** Styles of a button that becomes square without its caption in the toolbar above the panel. */
export const OUTER_ICON_CLASS =
  "@max-5xl:group-data-outer/toolbar:w-control @max-5xl:group-data-outer/toolbar:p-0";

/** Asynchronous action and the caption that shows its result. */
type Action = { doneCaption: Text; run: () => Promise<void> };

type ActionButtonProps = {
  ref?: Ref<HTMLButtonElement>;
  caption: string;
  label: string;
  Icon: LucideIcon;
  disabled: boolean;
  /** Hides the caption, so that only the icon shows the result. */
  isCompact?: boolean;
  action: Action;
  menu?: (Action & { name: string })[];
};

/**
 * Renders a button that runs an asynchronous action.
 *
 * - runs the action and shows its progress
 * - if the action succeeds — shows the result for a limited time
 * - if the action fails — shows a message with the error
 * - if there is a menu — opens it on hover or with the arrow keys, on a touch screen — with a press instead of the action
 */
export function ActionButton({
  ref,
  caption,
  label,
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
      setDoneCaption(selected.doneCaption);
    } catch (error) {
      await showError(error instanceof Error ? error.message : error);
    } finally {
      setIsRunning(false);
    }
  }

  /** Runs the main action or opens the menu on a touch screen. */
  function handleClick() {
    if (menu.length > 0 && matchMedia("(pointer: coarse)").matches) {
      setIsMenuOpen(!isMenuOpen);
    } else {
      run(action);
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
      title={menu.length > 0 ? undefined : label}
      aria-label={label}
      disabled={disabled || isRunning}
      className={isCompact ? "size-touch [&_svg]:size-5" : OUTER_ICON_CLASS}
      onClick={handleClick}
    >
      {icon}
      <span
        role={isCompact ? "status" : undefined}
        className={isCompact ? "sr-only" : "@max-5xl:hidden"}
      >
        {doneCaption === null ? caption : t(doneCaption)}
      </span>
    </Button>
  );

  if (menu.length === 0) {
    return button;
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
        <Menu.Positioner sideOffset={4} align="end" className="z-10">
          <Menu.Popup className="ui-menu outline-none">
            {menu.map((item) => (
              <Menu.Item
                key={item.name}
                onClick={() => run(item)}
                className="ui-menu-item outline-none select-none data-highlighted:bg-hover"
              >
                {item.name}
              </Menu.Item>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
