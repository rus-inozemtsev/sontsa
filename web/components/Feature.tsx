/**
 * @see https://tailwindcss.com/docs/filter-blur
 */
import type { ReactNode } from "react";

type FeatureProps = {
  title: string;
  glow: string;
  children: ReactNode;
};

/**
 * Renders a grid cell that describes a product feature.
 *
 * - fills the cell with a blurred gradient that blends with the adjacent cells
 * - shows the title and the description over it
 */
export function Feature({ title, glow, children }: FeatureProps) {
  return (
    <li className="relative py-4 sm:pr-6">
      <div
        aria-hidden="true"
        className={`absolute -inset-4 -z-10 blur-2xl ${glow}`}
      />
      <h2 className="font-semibold tracking-tight text-xl">{title}</h2>
      <div className="mt-1 leading-snug">{children}</div>
    </li>
  );
}
