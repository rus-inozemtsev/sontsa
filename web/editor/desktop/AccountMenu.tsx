/**
 * @see https://base-ui.com/react/components/menu
 * @see https://v2.tauri.app/develop/calling-frontend/
 * @see https://v2.tauri.app/plugin/opener/
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { useEffect, useRef, useState } from "react";
import { Menu } from "@base-ui/react/menu";
import { listen } from "@tauri-apps/api/event";
import { openUrl } from "@tauri-apps/plugin-opener";
import { ChevronsUpDown } from "lucide-react";
import {
  openAccountPage,
  signIn,
  signOut,
  useAccount,
} from "@/editor/desktop/account";
import { getHost } from "@/editor/host";
import { useSettings } from "@/editor/desktop/settings";
import {
  getGlobalHints,
  GLOBAL_ACTIONS,
  WINDOW_SHORTCUTS,
} from "@/editor/desktop/shortcuts";
import { Avatar } from "@/editor/desktop/Avatar";
import { MenuItem } from "@/editor/MenuItem";
import { SettingsDialog } from "@/editor/desktop/SettingsDialog";
import {
  getShortcutGroups,
  HELP_KEYS,
  SETTINGS_KEYS,
} from "@/editor/shortcuts";
import { ShortcutsDialog } from "@/editor/ShortcutsDialog";
import { useTranslator } from "@/editor/translator";
import { WithTooltip } from "@/editor/WithTooltip";

/** Address of the documentation. */
const DOCS_URL = "https://plotno.by/docs/sontsa";

/** Event that asks to open the settings. */
const SETTINGS_EVENT = "settings-requested";

/**
 * Renders the avatar of the user that opens the menu of the profile.
 *
 * - wide form — shows the name next to the avatar
 * - signed in — offers to open the page of the account
 * - signed out — shows an empty avatar and offers to sign in
 * - opens the settings, also on a request from the menu bar, the list of keys and the documentation
 * - keeps the keyboard events of the menu away from the editor
 */
export function AccountMenu({ isWide }: { isWide: boolean }) {
  const account = useAccount();
  const { shortcuts } = useSettings();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [areSettingsOpen, setAreSettingsOpen] = useState(false);
  const [areKeysOpen, setAreKeysOpen] = useState(false);
  const name = account && (account.name?.trim() || account.email);
  const translator = useTranslator();
  const title = name ?? "Not signed in";

  useEffect(() => {
    const unlisten = listen(SETTINGS_EVENT, () => setAreSettingsOpen(true));
    return () => {
      unlisten.then((stop) => stop());
    };
  }, []);

  /** Signs the user in and shows a message if it fails. */
  async function handleSignIn() {
    setIsSigningIn(true);
    try {
      await signIn();
    } catch (error) {
      await getHost().showError(error, "Failed to sign in");
    } finally {
      setIsSigningIn(false);
    }
  }

  /** Signs the user out and shows a message if it fails. */
  async function handleSignOut() {
    try {
      await signOut();
    } catch (error) {
      await getHost().showError(error, "Failed to sign out");
    }
  }

  const trigger = (
    <Menu.Trigger
      ref={triggerRef}
      aria-label={`Profile: ${title}`}
      className={`flex shrink-0 items-center text-left outline-none hover:bg-hover focus-visible:ring-3 focus-visible:ring-foreground/30 data-popup-open:bg-hover ${isWide ? "h-11 gap-2.5 rounded-control px-2" : "size-8 justify-center rounded-full pointer-coarse:size-touch"}`}
    >
      <Avatar name={name} picture={account?.picture} />
      {isWide && (
        <>
          <span className="min-w-0 truncate">{title}</span>
          <ChevronsUpDown className="ml-auto size-4 shrink-0 text-faint" />
        </>
      )}
    </Menu.Trigger>
  );

  return (
    <>
      <Menu.Root modal={false}>
        <WithTooltip label={title} side="right" isNamed={isWide}>
          {trigger}
        </WithTooltip>
        <Menu.Portal>
          <Menu.Positioner
            side={isWide ? "top" : "right"}
            align={isWide ? "start" : "end"}
            sideOffset={isWide ? 4 : 8}
            className="z-20"
          >
            <Menu.Popup
              onKeyDown={(event) => event.stopPropagation()}
              className="ui-menu w-56 outline-none"
            >
              {account ? (
                <>
                  <p className="truncate px-3 pt-1 pb-2 text-xs text-muted">
                    {account.email}
                  </p>
                  <MenuItem
                    onClick={() =>
                      openAccountPage().catch((error) =>
                        getHost().showError(
                          error,
                          "Failed to open the page of the account",
                        ),
                      )
                    }
                  >
                    Account
                  </MenuItem>
                </>
              ) : (
                <>
                  <MenuItem onClick={handleSignIn}>
                    {isSigningIn ? "Open the sign-in page again" : "Sign in"}
                  </MenuItem>
                  <Menu.Separator className="my-1.5 border-t" />
                </>
              )}
              <MenuItem
                keys={SETTINGS_KEYS}
                onClick={() => setAreSettingsOpen(true)}
              >
                Settings
              </MenuItem>
              <MenuItem keys={HELP_KEYS} onClick={() => setAreKeysOpen(true)}>
                Keys
              </MenuItem>
              <MenuItem
                onClick={() =>
                  openUrl(DOCS_URL).catch((error) =>
                    getHost().showError(
                      error,
                      "Failed to open the documentation",
                    ),
                  )
                }
              >
                Docs
              </MenuItem>
              {account && (
                <>
                  <Menu.Separator className="my-1.5 border-t" />
                  <MenuItem onClick={handleSignOut}>Sign out</MenuItem>
                </>
              )}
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
        groups={[
          {
            title: "In any app",
            hints: getGlobalHints(shortcuts, GLOBAL_ACTIONS),
          },
          ...getShortcutGroups(translator, {
            picture: [],
            window: WINDOW_SHORTCUTS,
          }),
        ]}
        isOpen={areKeysOpen}
        onOpenChange={setAreKeysOpen}
        returnFocusRef={triggerRef}
      />
    </>
  );
}
