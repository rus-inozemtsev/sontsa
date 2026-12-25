/**
 * @see https://bun.sh/docs/test/writing-tests
 * @see https://bun.sh/docs/test/mocks
 */
import { describe, expect, mock, test } from "bun:test";
import type { ArrowShape } from "@/editor/shapes";

mock.module("@/editor/textSize", () => ({
  LINE_HEIGHT: 1.25,
  measureText: (text: string, fontSize: number) => {
    const lines = text.split("\n");
    return {
      width: Math.max(...lines.map(({ length }) => length)) * fontSize,
      height: lines.length * fontSize * 1.25,
    };
  },
}));

const { getLabelLayout, getPlateCenter } = await import("@/editor/arrowLabel");
const { getBounds, moveShape, replaceText } = await import("@/editor/shapes");

const arrow: ArrowShape = {
  id: 1,
  type: "arrow",
  color: "#c10007",
  strokeWidth: 4,
  start: { x: 0, y: 0 },
  end: { x: 400, y: 0 },
};

const size = { width: 100, height: 40 };

describe("getPlateCenter", () => {
  test("returns the middle of a long arrow without its tip", () => {
    expect(getPlateCenter(arrow, size)).toEqual({ x: 192, y: 0 });
  });

  test("places the plate behind the start of a short arrow", () => {
    const right = { ...arrow, end: { x: 60, y: 0 } };
    expect(getPlateCenter(right, size)).toEqual({ x: -50, y: 0 });
    const down = { ...arrow, end: { x: 0, y: 60 } };
    expect(getPlateCenter(down, size)).toEqual({ x: 0, y: -20 });
  });

  test("returns a finite point for an arrow without a length", () => {
    const point = { ...arrow, end: arrow.start };
    expect(getPlateCenter(point, size)).toEqual({ x: -50, y: 0 });
  });
});

describe("getLabelLayout", () => {
  test("returns a square plate for an empty label", () => {
    const { plate } = getLabelLayout(arrow, "");
    expect(plate.width).toBe(plate.height);
  });

  test("moves with the arrow", () => {
    const moved = moveShape(arrow, 30, 50) as ArrowShape;
    const { plate } = getLabelLayout(arrow, "Label");
    expect(getLabelLayout(moved, "Label").plate).toEqual({
      ...plate,
      x: plate.x + 30,
      y: plate.y + 50,
    });
  });
});

test("the bounds contain the plate", () => {
  const short = replaceText({ ...arrow, end: { x: 60, y: 0 } }, "Two\nlines");
  const { plate } = getLabelLayout(short as ArrowShape, "Two\nlines");
  const bounds = getBounds([short]);
  expect(bounds.x).toBe(plate.x);
  expect(bounds.y).toBe(plate.y);
  expect(bounds.height).toBe(plate.height);
});
