/**
 * @see https://ui.shadcn.com/docs/components/button
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Node/contains
 */
import { useEffect, useEffectEvent, useRef } from "react";
import { Button } from "@/editor/components/ui/button";
import { Key } from "@/editor/Key";
import { useTranslator } from "@/editor/translator";

type CropBarProps = {
  onReset: () => void;
  onCancel: () => void;
  onApply: () => void;
};

/**
 * Renders the buttons that finish the crop.
 *
 * - "Reset" — selects the whole image
 * - "Cancel" or Escape — keeps the previous crop
 * - "Crop" or Enter — applies the new crop
 * - Enter on a focused button — presses this button
 */
export function CropBar({ onReset, onCancel, onApply }: CropBarProps) {
  const { t } = useTranslator();
  const barRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (
      event.key === "Enter" &&
      !barRef.current!.contains(event.target as Node)
    ) {
      event.preventDefault();
      onApply();
    }
    if (event.key === "Escape") {
      onCancel();
    }
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  return (
    <div
      ref={barRef}
      role="group"
      aria-label={t("Crop")}
      className="absolute inset-x-1 bottom-4 mx-auto flex w-fit gap-2 rounded-panel border bg-window p-2 shadow-lg handheld:gap-0 handheld:p-1"
    >
      <Button variant="quiet" className="handheld:px-3" onClick={onReset}>
        {t("Reset")}
      </Button>
      <Button variant="quiet" className="handheld:px-3" onClick={onCancel}>
        {t("Cancel")} <Key isHint>Esc</Key>
      </Button>
      <Button variant="primary" className="handheld:px-3" onClick={onApply}>
        {t("Crop")} <Key isHint>Enter</Key>
      </Button>
    </div>
  );
}
