/**
 * @see https://bun.sh/docs/test/writing-tests
 */
import { describe, expect, test } from "bun:test";
import { type History, record, redo, undo } from "@/editor/history";
import type { Shape } from "@/editor/shapes";

/** Creates a state with one line that ends at a coordinate. */
function createState(x: number): Shape[] {
  return [
    {
      id: 1,
      type: "line",
      color: "#000000",
      strokeWidth: 4,
      start: { x: 0, y: 0 },
      end: { x, y: 0 },
    },
  ];
}

const empty: History = { past: [], present: [], future: [] };
const first = createState(10);
const second = createState(20);

describe("history", () => {
  test("goes several states back and forward", () => {
    const history = record(record(empty, first, false), second, false);
    const start = undo(undo(history));
    expect(start.present).toEqual([]);
    expect(undo(start)).toBe(start);
    const end = redo(redo(start));
    expect(end.present).toBe(second);
    expect(redo(end)).toBe(end);
  });

  test("undoes a change and its continuation together", () => {
    const history = record(record(empty, first, false), second, true);
    expect(undo(history).present).toEqual([]);
  });

  test("ignores a state without visible changes", () => {
    const history = record(empty, first, false);
    const { past, present } = record(history, createState(10), false);
    expect(past).toHaveLength(1);
    expect(present).toEqual(first);
  });

  test("undoes a property that the shape did not have", () => {
    const [line] = first;
    const arrow: Shape = { ...line, type: "arrow", strokeWidth: 4 };
    const labelled: Shape = { ...arrow, label: "Label" };
    const history = record(record(empty, [arrow], false), [labelled], false);
    expect(undo(history).present).toEqual([arrow]);
    const emptied = record(history, [{ ...labelled, label: undefined }], false);
    expect(undo(emptied).present).toEqual([labelled]);
  });

  test("clears the undone states after a new change", () => {
    const undone = undo(record(empty, first, false));
    expect(redo(record(undone, second, false)).present).toBe(second);
  });
});
