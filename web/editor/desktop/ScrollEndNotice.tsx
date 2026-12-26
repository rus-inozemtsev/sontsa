/**
 * @see https://lucide.dev/guide/packages/lucide-react
 * @see https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role
 */
import { TriangleAlert } from "lucide-react";

/** Texts about the reasons that end a capture with scrolling before the user does. */
const TEXTS = {
  lost: "Sontsa lost its place in the window. The picture ends at that point.",
  limit: "The picture reached its size limit and ends at that point.",
  window: "The window was closed or resized. The picture ends at that point.",
};

/** Reason that ends a capture with scrolling before the user does. */
export type ScrollEnd = keyof typeof TEXTS;

/** Renders the message that a capture with scrolling has ended early. */
export function ScrollEndNotice({ reason }: { reason: ScrollEnd }) {
  return (
    <p role="status" className="flex items-center gap-2 px-4 pt-3">
      <TriangleAlert aria-hidden className="size-4 shrink-0" />
      {TEXTS[reason]}
    </p>
  );
}
