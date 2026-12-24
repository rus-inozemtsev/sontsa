import type { ReactNode } from "react";

type FeatureProps = { title: string; children: ReactNode };

/** Renders a grid cell with the title and the description of a product feature under a line. */
export function Feature({ title, children }: FeatureProps) {
  return (
    <li className="border-t-2 border-brand-line pt-4">
      <h2 className="text-xl font-semibold tracking-tight text-brand-text">
        {title}
      </h2>
      <div className="mt-1 leading-snug">{children}</div>
    </li>
  );
}
