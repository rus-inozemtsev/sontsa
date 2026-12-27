/**
 * @see https://tailwindcss.com/docs/pointer-events
 */
import type { ReactNode } from "react";
import { Key } from "@/editor/Key";
import { Mark } from "@/editor/Mark";
import type { ShortcutHint } from "@/editor/shortcuts";
import { useTranslator } from "@/editor/translator";

type EmptyHintProps = { hints: ShortcutHint[]; action?: ReactNode };

/**
 * Renders the hint of an empty canvas.
 *
 * - shows the mark of the product and invites to add an image
 * - shows the main button if there is one
 * - lists the other ways to add an image with their keyboard shortcuts, except on a touch screen
 * - passes all other pointer events to the canvas below
 */
export function EmptyHint({ hints, action }: EmptyHintProps) {
  const { t } = useTranslator();
  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-6 pb-12 select-none">
      <Mark className="size-16 text-mark" />
      <h1 className="text-xl font-semibold tracking-tight">
        <span className="pointer-coarse:hidden">{t("Drop an image here")}</span>
        <span className="hidden pointer-coarse:inline">
          {t("Add an image")}
        </span>
      </h1>
      {action && <div className="pointer-events-auto">{action}</div>}
      <dl className="ui-keys items-center text-muted pointer-coarse:hidden">
        {hints.map(({ action, keys }) => (
          <div key={action}>
            <dt>
              <Key>{keys}</Key>
            </dt>
            <dd>{action}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
