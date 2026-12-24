import type { ReactNode } from "react";

/** Styles of the main button. */
export const BUTTON_CLASS =
  "inline-flex items-baseline gap-2 rounded-control bg-foreground px-4 py-2 text-base font-semibold text-background outline-none hover:bg-foreground/80 focus-visible:ring-3 focus-visible:ring-foreground/30";

/** Styles of an underlined link. */
export const LINK_CLASS =
  "border-b border-foreground/25 outline-none hover:border-foreground hover:text-foreground focus-visible:ring-3 focus-visible:ring-foreground/30";

type ButtonLinkProps = { href: string; children: ReactNode };

/** Renders a link that looks like a button. */
export function ButtonLink({ href, children }: ButtonLinkProps) {
  return (
    <a href={href} className={BUTTON_CLASS}>
      {children}
    </a>
  );
}
