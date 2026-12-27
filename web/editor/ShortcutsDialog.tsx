import { Key } from "@/editor/Key";
import { isHelpShortcut, type ShortcutGroup } from "@/editor/shortcuts";
import { type DialogState, WindowDialog } from "@/editor/WindowDialog";
import { useTranslator } from "@/editor/translator";

/**
 * Renders the list of keyboard shortcuts.
 *
 * - shows the groups one under another
 * - shows the keys on the left and the action on the right
 */
export function ShortcutsDialog({
  groups,
  ...state
}: DialogState & { groups: ShortcutGroup[] }) {
  const { t } = useTranslator();
  return (
    <WindowDialog
      isWide
      {...state}
      title={t("Keys")}
      isShortcut={isHelpShortcut}
    >
      <div className="flex flex-col gap-8">
        {groups.map(({ title, hints }) => (
          <section key={title} className="flex flex-col gap-3">
            <h3 className="font-semibold">{title}</h3>
            <dl className="ui-keys items-center">
              {hints.map(({ keys, action }) => (
                <div key={action}>
                  <dt className="w-40">
                    {keys.split(" ").map((key, index) => (
                      <Key key={index}>{key}</Key>
                    ))}
                  </dt>
                  <dd>{action}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </WindowDialog>
  );
}
