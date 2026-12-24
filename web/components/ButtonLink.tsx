import type { ReactNode } from "react";

/** Styles of a neutral button. */
export const BUTTON_CLASS = "ui-button ui-button-primary ui-page-size";

/** Styles of the main button of the landing page. */
export const BRAND_BUTTON_CLASS = "ui-button ui-button-brand ui-page-size";

/** Styles of an additional button. */
export const SECONDARY_BUTTON_CLASS =
  "ui-button ui-button-secondary ui-page-size";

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
