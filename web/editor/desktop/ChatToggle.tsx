/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { PanelRight } from "lucide-react";
import { Button } from "@/editor/components/ui/button";
import { CHAT_TOGGLE_KEYS } from "@/editor/desktop/shortcuts";
import type { ChatToggleProps } from "@/editor/host";

/** Renders the button that shows and hides the chat. */
export function ChatToggle({ isOpen, onToggle }: ChatToggleProps) {
  const title = isOpen ? "Hide the chat" : "Show the chat";
  return (
    <Button
      variant="quiet"
      size="icon"
      title={`${title} ${CHAT_TOGGLE_KEYS}`}
      aria-label={title}
      aria-expanded={isOpen}
      className="aria-expanded:bg-transparent aria-expanded:hover:bg-hover"
      onClick={onToggle}
    >
      <PanelRight />
    </Button>
  );
}
