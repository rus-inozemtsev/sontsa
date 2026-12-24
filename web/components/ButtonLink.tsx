import type { ReactNode } from "react";

/** Styles shared by all buttons. */
const BASE_CLASS =
  "inline-flex items-baseline gap-2 rounded-control px-4 py-2 text-base font-semibold outline-none focus-visible:ring-3 focus-visible:ring-foreground/30";

/** Styles of a neutral button. */
export const BUTTON_CLASS = `${BASE_CLASS} bg-foreground text-background hover:bg-foreground/80`;

/** Styles of the main button of the landing page. */
export const BRAND_BUTTON_CLASS = `${BASE_CLASS} bg-brand text-brand-on hover:bg-brand-hover`;

/** Styles of an underlined link. */
export const LINK_CLASS =
  "border-b border-foreground/25 outline-none hover:border-brand-text hover:text-foreground focus-visible:ring-3 focus-visible:ring-foreground/30";

type ButtonLinkProps = { href: string; children: ReactNode };

/** Renders a link that looks like a button. */
export function ButtonLink({ href, children }: ButtonLinkProps) {
  return (
    <a href={href} className={BUTTON_CLASS}>
      {children}
    </a>
  );
}
