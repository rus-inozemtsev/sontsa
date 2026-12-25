/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { PanelLeft } from "lucide-react";
import { Button } from "@/editor/components/ui/button";
import { PICTURES_KEYS } from "@/editor/shortcuts";
import { useTranslator } from "@/editor/translator";
import { WithTooltip } from "@/editor/WithTooltip";

type SidebarToggleProps = { isWide: boolean; onToggle: () => void };

/** Renders the button that makes the panel with the pictures wide or compact. */
export function SidebarToggle({ isWide, onToggle }: SidebarToggleProps) {
  const { t } = useTranslator();
  const label = t(isWide ? "Make the panel compact" : "Make the panel wide");
  return (
    <WithTooltip label={label} keys={PICTURES_KEYS}>
      <Button
        variant="quiet"
        size="icon"
        aria-label={label}
        aria-expanded={isWide}
        className="aria-expanded:bg-transparent aria-expanded:hover:bg-hover"
        onClick={onToggle}
      >
        <PanelLeft />
      </Button>
    </WithTooltip>
  );
}
