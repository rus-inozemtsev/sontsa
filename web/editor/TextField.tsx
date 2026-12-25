/**
 * @see https://react.dev/reference/react-dom/components/textarea
 */
import type { CSSProperties } from "react";
import type { Point } from "@/editor/shapes";
import { LINE_HEIGHT, measureText } from "@/editor/textSize";
import { useTranslator } from "@/editor/translator";
import type { View } from "@/editor/view";

/** Text that is being typed, with the id of its shape. A text of its own also has its position and font size. */
export type TextDraft = { id: number; text: string } & (
  { type: "text"; start: Point; fontSize: number } | { type: "label" }
);

type TextCallbacks = {
  onChange: (text: string) => void;
  /** Runs when the input is finished. */
  onCommit: () => void;
};

type TextInputProps = TextCallbacks & {
  text: string;
  className?: string;
  style: CSSProperties;
};

/**
 * Renders a text input without a frame.
 *
 * - puts the cursor at the end of the initial text
 * - on Escape or when the focus is lost — finishes the input
 */
export function TextInput({
  text,
  className = "",
  style,
  onChange,
  onCommit,
}: TextInputProps) {
  const { t } = useTranslator();
  return (
    <textarea
      autoFocus
      aria-label={t("Text")}
      value={text}
      rows={text.split("\n").length}
      onChange={(event) => onChange(event.target.value)}
      onFocus={(event) =>
        event.target.setSelectionRange(text.length, text.length)
      }
      onBlur={onCommit}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.currentTarget.blur();
        }
      }}
      className={`absolute resize-none font-canvas overflow-hidden whitespace-pre outline-none ${className}`}
      style={{ lineHeight: LINE_HEIGHT, ...style }}
    />
  );
}

export type TextFieldProps = TextCallbacks & {
  draft: TextDraft;
  view: View;
  color: string;
};

/** Renders the field in which a text of the scene is typed, at its place and scale in the scene. */
export function TextField({
  draft,
  view,
  color,
  ...callbacks
}: TextFieldProps & { draft: { type: "text" } }) {
  const { text, start, fontSize } = draft;
  return (
    <TextInput
      {...callbacks}
      text={text}
      style={{
        left: view.x + start.x * view.zoom,
        top: view.y + start.y * view.zoom,
        width: (measureText(text, fontSize).width + fontSize) * view.zoom,
        color,
        fontSize: fontSize * view.zoom,
      }}
    />
  );
}
