/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/mousedown_event
 */
import { BLACK, COLORS } from "@/editor/colors";
import { IS_MAC } from "@/editor/platform";
import { useTranslator } from "@/editor/translator";
import { WithTooltip } from "@/editor/WithTooltip";

/** Label of the modifier key that activates colors. */
export const COLOR_MODIFIER = IS_MAC ? "⌥" : "Alt+";

/** Styles of a button with a color. */
const SWATCH_BUTTON_CLASS =
  "group flex size-8 items-center justify-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-foreground/30 pointer-coarse:size-touch";

/** Renders the circle of a color. The circle is outlined inside a pressed button. */
export function Swatch({ value }: { value: string }) {
  return (
    <span
      className={`size-6 rounded-full border border-foreground/25 outline-offset-2 outline-foreground group-aria-pressed:outline-2 ${value === BLACK ? "dark:border-field" : ""}`}
      style={{ backgroundColor: value }}
    />
  );
}

type ColorSwatchesProps = {
  color: string;
  onChange: (color: string) => void;
  className: string;
};

/**
 * Renders a button for each color.
 *
 * - highlights the active color
 * - keeps the focus in the text field when a color is pressed with the mouse
 */
export function ColorSwatches({
  color,
  onChange,
  className,
}: ColorSwatchesProps) {
  const { t } = useTranslator();
  return (
    <div role="group" aria-label={t("Color")} className={className}>
      {COLORS.map(({ value, label }, index) => (
        <WithTooltip
          key={value}
          label={t(label)}
          keys={`${COLOR_MODIFIER}${index + 1}`}
        >
          <button
            type="button"
            aria-label={t(label)}
            aria-pressed={value === color}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onChange(value)}
            className={SWATCH_BUTTON_CLASS}
          >
            <Swatch value={value} />
          </button>
        </WithTooltip>
      ))}
    </div>
  );
}
