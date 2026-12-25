/**
 * @see https://base-ui.com/react/components/popover
 */
import { useRef, useState } from "react";
import { Popover } from "@base-ui/react/popover";
import { COLOR_MODIFIER, ColorSwatches, Swatch } from "@/editor/ColorSwatches";
import { COLORS } from "@/editor/colors";
import { Button } from "@/editor/components/ui/button";
import { useTranslator } from "@/editor/translator";
import { WithCaption } from "@/editor/WithCaption";

type ColorPickerProps = { color: string; onChange: (color: string) => void };

/**
 * Renders the active color as a button that opens the palette.
 *
 * - shows the palette below the button and its caption
 * - closes the palette after a color is chosen
 * - opened with the keyboard — moves the focus to the active color and then back to the button
 */
export function ColorPicker({ color, onChange }: ColorPickerProps) {
  const { t } = useTranslator();
  const anchorRef = useRef<HTMLDivElement>(null);
  const paletteRef = useRef<HTMLDivElement>(null);
  const isKeyboardRef = useRef(false);
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Popover.Root open={isOpen} onOpenChange={setIsOpen}>
      <div ref={anchorRef}>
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
      </div>
      <Popover.Portal>
        <Popover.Positioner anchor={anchorRef} sideOffset={12} className="z-10">
          <Popover.Popup
            aria-label={t("Color")}
            ref={paletteRef}
            initialFocus={(type) => {
              isKeyboardRef.current = type === "keyboard";
              return (
                isKeyboardRef.current &&
                (paletteRef.current?.querySelector<HTMLElement>(
                  "[aria-pressed=true]",
                ) ??
                  true)
              );
            }}
            finalFocus={() => isKeyboardRef.current}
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
