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
import { trackDownload } from "@/lib/analytics";
import { SettingsDialog } from "@/editor/web/SettingsDialog";
import { getOpenShortcut } from "@/editor/web/shortcuts";
import { useTranslator } from "@/editor/translator";
import { WithTooltip } from "@/editor/WithTooltip";
import { LanguageItems } from "@/editor/web/LanguageItems";
import { LOCALES } from "@/lib/locales";
import { DOCS_URLS } from "@/lib/site";

type AppMenuProps = {
  isWide: boolean;
  /** Tells whether the menu belongs to the interface for phones. */
  isPhone?: boolean;
};

/**
 * Renders the button that opens the menu of the editor in the browser.
 *
 * - opens the settings, the list of keys, the documentation and the page about the product
 * - offers to install the editor as an app if the browser can do it
 * - on macOS — offers to download the Mac app
 * - on a phone — hides the list of keys and the Mac app
 * - changes the language
 * - keeps the keyboard events of the menu away from the editor
 */
export function AppMenu({ isWide, isPhone = false }: AppMenuProps) {
  const translator = useTranslator();
  const { t, locale } = translator;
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

  const isCompact = !isWide && !isPhone;
  const trigger = (
    <Menu.Trigger
      ref={triggerRef}
      aria-label={t("Menu")}
      className={`flex shrink-0 items-center gap-2.5 rounded-control text-left outline-none hover:bg-hover focus-visible:ring-3 focus-visible:ring-foreground/30 data-popup-open:bg-hover ${isWide ? "h-11 px-3" : "justify-center"} ${isPhone ? "size-11" : ""} ${isCompact ? "size-8 pointer-coarse:size-touch" : ""}`}
    >
      <Settings
        className={`shrink-0 ${isPhone ? "size-5 text-muted" : "size-4"}`}
      />
      {isWide && (
        <>
          {t("Menu")}
          <ChevronsUpDown className="ml-auto size-4 shrink-0 text-faint" />
        </>
      )}
    </Menu.Trigger>
  );

  return (
    <>
      <Menu.Root modal={false}>
        <WithTooltip label={t("Menu")} side="right" isNamed={!isCompact}>
          {trigger}
        </WithTooltip>
        <Menu.Portal>
          <Menu.Positioner
            side={isCompact ? "right" : "top"}
            align={isCompact ? "end" : "start"}
            sideOffset={isCompact ? 8 : 4}
            className="z-20"
          >
            <Menu.Popup
              onKeyDown={(event) => event.stopPropagation()}
              className="ui-menu w-56 outline-none"
            >
              <MenuItem
                keys={isPhone ? undefined : SETTINGS_KEYS}
                onClick={() => setAreSettingsOpen(true)}
              >
                {t("Settings")}
              </MenuItem>
              {!isPhone && (
                <MenuItem
                  keys={HELP_KEYS}
                  isForKeyboard
                  onClick={() => setAreKeysOpen(true)}
                >
                  {t("Keys")}
                </MenuItem>
              )}
              <MenuItem onClick={() => openPage(DOCS_URLS[locale])}>
                {t("Docs")}
              </MenuItem>
              <Menu.Separator className="my-1.5 border-t" />
              {IS_MAC && !isPhone && (
                <MenuItem
                  onClick={() => {
                    trackDownload(DOWNLOAD_URL);
                    openPage(DOWNLOAD_URL);
                  }}
                >
                  {t("Download for Mac")}
                </MenuItem>
              )}
              {installWay && (
                <MenuItem onClick={handleInstall}>{t("Install")}</MenuItem>
              )}
              <MenuItem onClick={() => openPage(LOCALES[locale].path)}>
                {t("About Sontsa")}
              </MenuItem>
              <Menu.Separator className="my-1.5 border-t" />
              <LanguageItems />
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
        groups={getShortcutGroups(translator, {
          picture: [getOpenShortcut(translator)],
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
