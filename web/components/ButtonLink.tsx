import type { ReactNode } from "react";

/** Styles that all buttons share. */
const BASE_CLASS =
  "inline-flex items-baseline gap-2 rounded-lg font-heading font-semibold outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 focus-visible:ring-offset-orange-50";

/** Styles of the main button. */
export const BUTTON_CLASS = `${BASE_CLASS} bg-neutral-950 px-4 py-2 text-orange-50 hover:bg-neutral-800`;

/** Styles of a button that is less prominent than the main one. */
const SECONDARY_BUTTON_CLASS = `${BASE_CLASS} border border-neutral-950/25 px-3 py-1 text-sm hover:border-neutral-950`;

type ButtonLinkProps = {
  href: string;
  isSecondary?: boolean;
  children: ReactNode;
};

/** Renders a link that looks like a main or a secondary button. */
export function ButtonLink({ href, isSecondary, children }: ButtonLinkProps) {
  return (
    <a
      href={href}
      className={isSecondary ? SECONDARY_BUTTON_CLASS : BUTTON_CLASS}
    >
      {children}
    </a>
  );
}
