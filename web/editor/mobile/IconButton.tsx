/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import type { LucideIcon } from "lucide-react";
import { Button } from "@/editor/components/ui/button";

type IconButtonProps = {
  label: string;
  Icon: LucideIcon;
  disabled?: boolean;
  onClick: () => void;
};

/** Renders a button with an icon that is large enough for a finger on any screen. */
export function IconButton({
  label,
  Icon,
  disabled,
  onClick,
}: IconButtonProps) {
  return (
    <Button
      variant="quiet"
      size="icon"
      aria-label={label}
      disabled={disabled}
      className="size-touch [&_svg]:size-5"
      onClick={onClick}
    >
      <Icon />
    </Button>
  );
}
