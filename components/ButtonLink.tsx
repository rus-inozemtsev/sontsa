import type { ReactNode } from "react";

type ButtonLinkProps = { href: string; children: ReactNode };

/** Renders a link that looks like a button. */
export function ButtonLink({ href, children }: ButtonLinkProps) {
  return (
    <a
      href={href}
      className="inline-flex items-baseline gap-2 rounded-lg bg-neutral-950 px-4 py-2 font-heading font-semibold text-orange-50 outline-none hover:bg-neutral-800 focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 focus-visible:ring-offset-orange-50"
    >
      {children}
    </a>
  );
}
