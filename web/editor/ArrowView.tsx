/**
 * @see https://react.dev/reference/react/useId
 * @see https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/clipPath
 */
import { useId } from "react";
import {
  getLabelLayout,
  getPlateCutout,
  getPlatePath,
  PLATE_OPACITY,
} from "@/editor/arrowLabel";
import { getTextColor } from "@/editor/colors";
import { getArrowPath } from "@/editor/paths";
import { type ArrowShape } from "@/editor/shapes";

type ArrowViewProps = {
  arrow: ArrowShape;
  /** Tells whether the text of the label is shown by the text field over the plate. */
  isLabelEdited: boolean;
};

/**
 * Renders an arrow with its label.
 *
 * - draws the arrow around the plate of the label
 * - draws the plate, also for an empty label that is being edited
 * - draws the text unless it is being edited
 */
export function ArrowView({ arrow, isLabelEdited }: ArrowViewProps) {
  const clipId = useId();
  const { color, strokeWidth, label = "" } = arrow;
  const layout =
    label || isLabelEdited ? getLabelLayout(arrow, label) : undefined;
  return (
    <>
      {layout && (
        <clipPath id={clipId}>
          <path d={getPlateCutout(arrow, layout)} clipRule="evenodd" />
        </clipPath>
      )}
      <path
        d={getArrowPath(arrow, strokeWidth)}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        clipPath={layout && `url(#${clipId})`}
      />
      {layout && (
        <path
          d={getPlatePath(layout)}
          fill={color}
          fillOpacity={PLATE_OPACITY}
        />
      )}
      {layout && !isLabelEdited && (
        <text
          fill={getTextColor(color)}
          fontSize={layout.fontSize}
          textAnchor="middle"
          className="font-canvas whitespace-pre"
        >
          {layout.lines.map(({ text, x, y }, index) => (
            <tspan key={index} x={x} y={y}>
              {text}
            </tspan>
          ))}
        </text>
      )}
    </>
  );
}
