import type { ReactNode } from "react";

/**
 * Renders a toolbar button with a caption.
 *
 * - shows the button
 * - shows the caption below it, except on a touch screen
 */
export function WithCaption({
  caption,
  children,
}: {
  caption: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-8 flex-col items-center gap-1">
      <div className="flex h-9 items-center pointer-coarse:h-touch">
        {children}
      </div>
      <span className="text-xs leading-none whitespace-nowrap text-muted pointer-coarse:hidden">
        {caption}
      </span>
    </div>
  );
}
