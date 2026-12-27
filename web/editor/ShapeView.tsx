/**
 * @see https://react.dev/reference/react-dom/components#all-svg-components
 * @see https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/pointer-events
 */
import { ArrowView } from "@/editor/ArrowView";
import { getStrokePath } from "@/editor/paths";
import { getBox, getFontSize, type Shape } from "@/editor/shapes";

/** Width of the invisible outline that receives pointer events of lines, arrows and freehand strokes, relative to the visible one. */
const HIT_RATIO = 5;

type ShapeViewProps = {
  shape: Shape;
  /** Tells whether the label of the shape is being edited. */
  isEdited?: boolean;
};

/**
 * Renders a shape as SVG elements.
 *
 * - selects the elements by the shape type
 * - applies the shape color to outlines and text
 */
export function ShapeView({ shape, isEdited = false }: ShapeViewProps) {
  const box = getBox(shape);
  const outline = {
    fill: "none",
    stroke: shape.color,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  } as const;

  switch (shape.type) {
    case "image":
      return (
        <svg
          {...box}
          viewBox={`${shape.crop.x} ${shape.crop.y} ${shape.crop.width} ${shape.crop.height}`}
          preserveAspectRatio="none"
        >
          <image
            href={shape.url}
            preserveAspectRatio="none"
            {...shape.source}
          />
        </svg>
      );
    case "rectangle":
      return (
        <rect
          {...box}
          {...outline}
          strokeWidth={shape.strokeWidth}
          pointerEvents="all"
        />
      );
    case "ellipse":
      return (
        <ellipse
          cx={box.x + box.width / 2}
          cy={box.y + box.height / 2}
          rx={box.width / 2}
          ry={box.height / 2}
          {...outline}
          strokeWidth={shape.strokeWidth}
          pointerEvents="all"
        />
      );
    case "pen":
    case "line":
    case "arrow": {
      const { start, end } = shape;
      const line =
        shape.type === "pen"
          ? getStrokePath(shape, shape.points)
          : `M ${start.x} ${start.y} L ${end.x} ${end.y}`;
      return (
        <>
          <path
            d={line}
            fill="none"
            stroke="transparent"
            strokeWidth={HIT_RATIO * shape.strokeWidth}
          />
          {shape.type === "arrow" ? (
            <ArrowView arrow={shape} isLabelEdited={isEdited} />
          ) : (
            <path d={line} {...outline} strokeWidth={shape.strokeWidth} />
          )}
        </>
      );
    }
    case "text": {
      const lines = shape.text.split("\n");
      const lineHeight = box.height / lines.length;
      return (
        <>
          <rect {...box} fill="none" pointerEvents="all" />
          <text
            fill={shape.color}
            fontSize={getFontSize(shape)}
            className="font-canvas whitespace-pre"
          >
            {lines.map((line, index) => (
              <tspan
                key={index}
                dominantBaseline="central"
                x={box.x}
                y={box.y + (index + 0.5) * lineHeight}
              >
                {line}
              </tspan>
            ))}
          </text>
        </>
      );
    }
  }
}
