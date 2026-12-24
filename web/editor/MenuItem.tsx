/**
 * @see https://base-ui.com/react/components/menu
 */
import type { ReactNode } from "react";
import { Menu } from "@base-ui/react/menu";
import { Key } from "@/editor/Key";

type MenuItemProps = {
  keys?: string;
  isForKeyboard?: boolean;
  onClick: () => void;
  children: ReactNode;
};

/** Renders an item of the menu with its shortcut. An item for the keyboard is hidden on a touch screen. */
export function MenuItem({
  keys,
  isForKeyboard = false,
  onClick,
  children,
}: MenuItemProps) {
  return (
    <Menu.Item
      onClick={onClick}
      className={`ui-menu-item justify-between outline-none select-none data-highlighted:bg-hover ${isForKeyboard ? "pointer-coarse:hidden" : ""}`}
    >
      {children}
      {keys && <Key isHint>{keys}</Key>}
    </Menu.Item>
  );
}
