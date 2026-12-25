/**
 * @see https://base-ui.com/react/components/popover
 */
import { useState } from "react";
import { Popover } from "@base-ui/react/popover";
import { COLOR_MODIFIER, ColorSwatches, Swatch } from "@/editor/ColorSwatches";
import { COLORS } from "@/editor/colors";
import { Button } from "@/editor/components/ui/button";
import { useTranslator } from "@/editor/translator";
import { WithCaption } from "@/editor/WithCaption";

/** Distance from the button to the palette below the caption, in pixels. */
const PALETTE_OFFSET = 32;

type ColorPickerProps = { color: string; onChange: (color: string) => void };

/**
 * Renders the active color as a button that opens the palette.
 *
 * - shows the palette below the button
 * - closes the palette after a color is chosen
 * - moves the focus only when the palette is opened with the keyboard
 */
export function ColorPicker({ color, onChange }: ColorPickerProps) {
  const { t } = useTranslator();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Popover.Root open={isOpen} onOpenChange={setIsOpen}>
      <WithCaption caption={`${COLOR_MODIFIER}1–${COLORS.length}`}>
        <Popover.Trigger
          title={t("Color")}
          aria-label={t("Color")}
          onMouseDown={(event) => event.preventDefault()}
          render={<Button variant="quiet" size="icon" />}
        >
          <Swatch value={color} />
        </Popover.Trigger>
      </WithCaption>
      <Popover.Portal>
        <Popover.Positioner sideOffset={PALETTE_OFFSET} className="z-10">
          <Popover.Popup
            aria-label={t("Color")}
            initialFocus={(type) => type === "keyboard"}
            finalFocus={(type) => type === "keyboard"}
            className="ui-menu outline-none"
          >
            <ColorSwatches
              color={color}
              onChange={(value) => {
                onChange(value);
                setIsOpen(false);
              }}
              className="flex gap-1 p-1"
            />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
