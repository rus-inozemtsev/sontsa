/**
 * @see https://tailwindcss.com/docs/filter-blur
 */
import type { ReactNode } from "react";

type FeatureProps = {
  title: string;
  glow: string;
  className?: string;
  children: ReactNode;
};

/**
 * Renders a grid cell that describes a product feature.
 *
 * - fills the cell with a blurred gradient that blends with the adjacent cells
 * - shows the title and the description over it
 */
export function Feature({ title, glow, className, children }: FeatureProps) {
  return (
    <li
      className={`relative py-3 pr-4 sm:py-5 sm:pr-6 lg:py-6 ${className ?? ""}`}
    >
      <div
        aria-hidden="true"
        className={`absolute -inset-4 -z-10 blur-2xl ${glow}`}
      />
      <h2 className="font-heading font-semibold tracking-tight sm:text-xl lg:text-2xl">
        {title}
      </h2>
      <div className="mt-1 text-base leading-snug sm:text-lg sm:leading-snug">
        {children}
      </div>
    </li>
  );
}
