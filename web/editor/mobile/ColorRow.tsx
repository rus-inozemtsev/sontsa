import { BLACK, COLORS } from "@/editor/colors";
import { useTranslator } from "@/editor/translator";

type ColorRowProps = { color: string; onChange: (color: string) => void };

/**
 * Renders the colors in one row.
 *
 * - highlights the active color
 * - keeps the focus in the text field when a color is pressed
 */
export function ColorRow({ color, onChange }: ColorRowProps) {
  const { t } = useTranslator();
  return (
    <div
      role="group"
      aria-label={t("Color")}
      className="pointer-events-auto flex w-full max-w-md rounded-panel border bg-window px-1 shadow-lg"
    >
      {COLORS.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-label={t(label)}
          aria-pressed={value === color}
          className="group flex h-touch min-w-0 flex-1 items-center justify-center rounded-control outline-none focus-visible:ring-3 focus-visible:ring-foreground/30"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onChange(value)}
        >
          <span
            className={`size-6 rounded-full border border-foreground/25 outline-offset-2 outline-foreground group-aria-pressed:outline-2 ${value === BLACK ? "dark:border-field" : ""}`}
            style={{ backgroundColor: value }}
          />
        </button>
      ))}
    </div>
  );
}
