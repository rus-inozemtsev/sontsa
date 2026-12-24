/**
 * @see https://react.dev/reference/react/useState
 */
import { useState } from "react";
import { RetentionField } from "@/editor/RetentionField";
import { isSettingsShortcut } from "@/editor/shortcuts";
import { ThemeField } from "@/editor/ThemeField";
import { type DialogState, WindowDialog } from "@/editor/WindowDialog";
import { useTranslator } from "@/editor/translator";

/**
 * Renders the settings of the editor in the browser.
 *
 * - changes the color theme
 * - changes the time during which the pictures are kept and shows its error
 */
export function SettingsDialog(state: DialogState) {
  const { t } = useTranslator();
  const [error, setError] = useState("");

  /** Applies a change and shows its error. */
  async function change(run: () => Promise<void>) {
    setError("");
    try {
      await run();
    } catch (cause) {
      setError(String(cause));
    }
  }

  return (
    <WindowDialog
      isWide
      {...state}
      title={t("Settings")}
      isShortcut={isSettingsShortcut}
    >
      <div className="ui-settings">
        <ThemeField />
        <RetentionField onChange={change} />
        {error && (
          <p role="alert" className="ui-error">
            {error}
          </p>
        )}
      </div>
    </WindowDialog>
  );
}
