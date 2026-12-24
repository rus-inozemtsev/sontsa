/**
 * @see https://base-ui.com/react/components/menu
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { useRef, useState } from "react";
import { Menu } from "@base-ui/react/menu";
import { ChevronsUpDown, Settings } from "lucide-react";
import { showError } from "@/editor/error";
import { MenuItem } from "@/editor/MenuItem";
import { IS_MAC } from "@/editor/platform";
import {
  getShortcutGroups,
  HELP_KEYS,
  SETTINGS_KEYS,
} from "@/editor/shortcuts";
import { ShortcutsDialog } from "@/editor/ShortcutsDialog";
import { promptInstall, useInstallWay } from "@/editor/web/install";
import { InstallDialog } from "@/editor/web/InstallDialog";
import { DOWNLOAD_URL, openPage } from "@/editor/web/links";
import { SettingsDialog } from "@/editor/web/SettingsDialog";
import { getPictureShortcuts } from "@/editor/web/shortcuts";

/** Address of the documentation. */
const DOCS_URL = "https://plotno.by/docs/sontsa";

/** Path of the page about the product. */
const ABOUT_PATH = "/";

/**
 * Renders the button that opens the menu of the editor in the browser.
 *
 * - opens the settings, the list of keys, the documentation and the page about the product
 * - offers to install the editor as an app if the browser can do it
 * - on macOS — offers to download the Mac app
 * - keeps the keyboard events of the menu away from the editor
 */
export function AppMenu({ isWide }: { isWide: boolean }) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const installWay = useInstallWay();
  const [areSettingsOpen, setAreSettingsOpen] = useState(false);
  const [areKeysOpen, setAreKeysOpen] = useState(false);
  const [areStepsOpen, setAreStepsOpen] = useState(false);

  /** Opens the system window of the installation or shows its steps. */
  function handleInstall() {
    if (installWay === "prompt") {
      promptInstall().catch((error) => showError(error, "Failed to install"));
    } else {
      setAreStepsOpen(true);
    }
  }

  return (
    <>
      <Menu.Root modal={false}>
        <Menu.Trigger
          ref={triggerRef}
          title={isWide ? undefined : "Menu"}
          aria-label="Menu"
          className={`flex h-11 shrink-0 items-center gap-2.5 rounded-control text-left outline-none hover:bg-hover focus-visible:ring-3 focus-visible:ring-foreground/30 data-popup-open:bg-hover ${isWide ? "px-3" : "justify-center"}`}
        >
          <Settings className="size-4 shrink-0" />
          {isWide && (
            <>
              Menu
              <ChevronsUpDown className="ml-auto size-4 shrink-0 text-faint" />
            </>
          )}
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner
            side="top"
            align="start"
            sideOffset={6}
            className="z-20"
          >
            <Menu.Popup
              onKeyDown={(event) => event.stopPropagation()}
              className="ui-menu w-56 outline-none"
            >
              <MenuItem
                keys={SETTINGS_KEYS}
                onClick={() => setAreSettingsOpen(true)}
              >
                Settings
              </MenuItem>
              <MenuItem
                keys={HELP_KEYS}
                isForKeyboard
                onClick={() => setAreKeysOpen(true)}
              >
                Keys
              </MenuItem>
              <MenuItem onClick={() => openPage(DOCS_URL)}>Docs</MenuItem>
              <Menu.Separator className="my-1.5 border-t" />
              {IS_MAC && (
                <MenuItem onClick={() => openPage(DOWNLOAD_URL)}>
                  Download for Mac
                </MenuItem>
              )}
              {installWay && (
                <MenuItem onClick={handleInstall}>Install</MenuItem>
              )}
              <MenuItem onClick={() => openPage(ABOUT_PATH)}>
                About Sontsa
              </MenuItem>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
      <SettingsDialog
        isOpen={areSettingsOpen}
        onOpenChange={setAreSettingsOpen}
        returnFocusRef={triggerRef}
      />
      <ShortcutsDialog
        groups={getShortcutGroups({
          picture: getPictureShortcuts(),
          window: [],
        })}
        isOpen={areKeysOpen}
        onOpenChange={setAreKeysOpen}
        returnFocusRef={triggerRef}
      />
      {installWay !== "prompt" && installWay && (
        <InstallDialog
          device={installWay}
          isOpen={areStepsOpen}
          onOpenChange={setAreStepsOpen}
          returnFocusRef={triggerRef}
        />
      )}
    </>
  );
}
