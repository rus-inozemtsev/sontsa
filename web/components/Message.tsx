import type { ReactNode } from "react";

type MessageProps = { title: string; children: ReactNode };

/** Renders a title with an explanation in the center of an empty page. */
export function Message({ title, children }: MessageProps) {
  return (
    <div className="m-auto flex flex-col items-center gap-4 text-center">
      <h1 className="text-2xl font-semibold tracking-tight text-balance xs:text-3xl sm:text-4xl">
        {title}
      </h1>
      <p className="text-muted">{children}</p>
    </div>
  );
}
