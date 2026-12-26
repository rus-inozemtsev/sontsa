/**
 * @see https://react.dev/reference/react/useState
 */
import { useState } from "react";
import { Button } from "@/editor/components/ui/button";
import { getHost } from "@/editor/host";
import { RetentionField } from "@/editor/RetentionField";
import {
  setLaunchAtLogin,
  setShortcut,
  useSettings,
} from "@/editor/desktop/settings";
import { ShortcutField } from "@/editor/desktop/ShortcutField";
import { GLOBAL_ACTIONS } from "@/editor/desktop/shortcuts";
import { isSettingsShortcut } from "@/editor/shortcuts";
import { ThemeField } from "@/editor/ThemeField";
import { checkForUpdates } from "@/editor/desktop/updates";
import { type DialogState, WindowDialog } from "@/editor/WindowDialog";

/**
 * Renders the settings.
 *
 * - changes the global shortcuts and shows the error if the keys are not available
 * - changes the color theme
 * - changes the time during which the pictures are kept
 * - turns the launch at login on or off
 * - shows the version and checks for updates
 */
export function SettingsDialog({
  isOpen,
  onOpenChange,
  returnFocusRef,
}: DialogState) {
  const [error, setError] = useState("");
  const { actions, shortcuts, isLaunchedAtLogin, version } = useSettings();

  /** Applies a change and shows its error. */
  async function change(run: () => Promise<void>) {
    setError("");
    try {
      await run();
    } catch (cause) {
      setError(String(cause));
    }
  }

  /** Closes the settings and asks to check for a new version. */
  async function closeAndCheck() {
    onOpenChange(false);
    try {
      await checkForUpdates();
    } catch (cause) {
      await getHost().showError(cause, "Failed to check for updates");
    }
  }

  return (
    <WindowDialog
      isWide
      title="Settings"
      isOpen={isOpen}
      onOpenChange={(next) => {
        setError("");
        onOpenChange(next);
      }}
      returnFocusRef={returnFocusRef}
      isShortcut={isSettingsShortcut}
    >
      <div className="ui-settings">
        <section>
          <h3>Keys in any app</h3>
          {GLOBAL_ACTIONS.filter(({ id }) => actions.includes(id)).map(
            ({ id, action }) => (
              <ShortcutField
                key={id}
                action={action}
                shortcut={shortcuts[id] ?? ""}
                onChange={(shortcut) => change(() => setShortcut(id, shortcut))}
              />
            ),
          )}
          {error && (
            <p role="alert" className="ui-error">
              {error}
            </p>
          )}
        </section>
        <ThemeField />
        <RetentionField onChange={change} />
        <section>
          <h3>Startup</h3>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              tabIndex={0}
              checked={isLaunchedAtLogin}
              onChange={({ target }) =>
                change(() => setLaunchAtLogin(target.checked))
              }
              className="ui-checkbox"
            />
            Open at login
          </label>
        </section>
        <section>
          <h3>Version</h3>
          <p className="text-muted">Sontsa {version}</p>
          <Button variant="secondary" onClick={closeAndCheck}>
            Check for updates
          </Button>
        </section>
      </div>
    </WindowDialog>
  );
}
