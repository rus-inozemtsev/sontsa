/**
 * @see https://react.dev/reference/react-dom/components/textarea
 */
import { getLabelLayout } from "@/editor/arrowLabel";
import { getTextColor } from "@/editor/colors";
import type { ArrowShape } from "@/editor/shapes";
import { type TextFieldProps, TextInput } from "@/editor/TextField";

/**
 * Renders the field in which the label of an arrow is typed.
 *
 * - covers the plate that the scene shows on the arrow
 * - centers the lines as the label does
 */
export function LabelField({
  arrow,
  view,
  color,
  draft,
  ...callbacks
}: TextFieldProps & { arrow: ArrowShape }) {
  const { plate, fontSize, paddingY } = getLabelLayout(arrow, draft.text);
  return (
    <TextInput
      {...callbacks}
      text={draft.text}
      className="text-center"
      style={{
        left: view.x + plate.x * view.zoom,
        top: view.y + plate.y * view.zoom,
        width: plate.width * view.zoom,
        height: plate.height * view.zoom,
        paddingBlock: paddingY * view.zoom,
        color: getTextColor(color),
        fontSize: fontSize * view.zoom,
      }}
    />
  );
}
