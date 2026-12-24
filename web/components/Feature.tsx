/**
 * @see https://tailwindcss.com/docs/grid-row
 */
import type { ReactNode } from "react";
import { Illustration } from "@/components/Illustration";
import type { IllustrationName } from "@/lib/illustrations";

type FeatureProps = {
  illustration: IllustrationName;
  title: string;
  children: ReactNode;
};

/**
 * Renders a grid cell that describes a product feature under a line.
 *
 * - on a narrow screen — shows the title next to the picture and the text below them
 * - on a wide screen — shows the title and the text next to the picture
 */
export function Feature({ illustration, title, children }: FeatureProps) {
  return (
    <li className="grid grid-cols-[auto_1fr] content-start gap-x-4 border-t-2 border-brand-line pt-4 sm:grid-rows-[auto_1fr] sm:gap-x-6">
      <Illustration
        name={illustration}
        className="size-16 sm:row-span-2 sm:size-26"
      />
      <h2 className="self-end text-xl font-semibold tracking-tight text-brand-text">
        {title}
      </h2>
      <div className="col-span-2 mt-2 leading-snug sm:col-span-1 sm:mt-1">
        {children}
      </div>
    </li>
  );
}
