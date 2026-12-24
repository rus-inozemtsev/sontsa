import type { ReactNode } from "react";

/** Renders a message at the bottom of the window. */
export function NoticeBar({ children }: { children: ReactNode }) {
  return (
    <div className="ui-notice pointer-events-auto mx-auto max-w-full">
      {children}
    </div>
  );
}
