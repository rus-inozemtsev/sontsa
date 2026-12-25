/**
 * @see https://bun.sh/docs/test/writing-tests
 */
import { expect, test } from "bun:test";
import { BLACK, COLORS, getTextColor } from "@/editor/colors";

test("selects a light text for the dark colors and a dark text for the light ones", () => {
  const texts = COLORS.map(({ value }) => getTextColor(value) === BLACK);
  expect(texts).toEqual([false, false, false, false, true, true, true, true]);
});

test("selects a dark text for the light colors of the older pictures", () => {
  for (const color of ["#fde047", "#7dd3fc", "#f9a8d4"]) {
    expect(getTextColor(color)).toBe(BLACK);
  }
});
