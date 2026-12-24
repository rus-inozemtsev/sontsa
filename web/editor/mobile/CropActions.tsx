import { Button } from "@/editor/components/ui/button";
import { useTranslator } from "@/editor/translator";

type CropActionsProps = {
  onReset: () => void;
  onCancel: () => void;
  onApply: () => void;
};

/** Renders the buttons that finish the crop in place of the tools. */
export function CropActions({ onReset, onCancel, onApply }: CropActionsProps) {
  const { t } = useTranslator();
  const actions = [
    { label: t("Reset"), variant: "quiet", run: onReset },
    { label: t("Cancel"), variant: "quiet", run: onCancel },
    { label: t("Crop"), variant: "primary", run: onApply },
  ] as const;
  return (
    <div
      role="group"
      aria-label={t("Crop")}
      className="flex h-14 shrink-0 items-center gap-1 border-t bg-background px-2"
    >
      {actions.map(({ label, variant, run }) => (
        <Button
          key={label}
          variant={variant}
          className="h-touch min-w-0 flex-1 px-2"
          onClick={run}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
