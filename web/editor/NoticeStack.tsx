import type { ReactNode } from "react";

/** Renders the messages one under another above the buttons at the bottom of the window. */
export function NoticeStack({ children }: { children: ReactNode }) {
  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-20 handheld:bottom-36 z-30 mx-auto flex max-w-md flex-col gap-2">
      {children}
    </div>
  );
}
