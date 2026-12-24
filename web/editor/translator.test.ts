/**
 * @see https://bun.sh/docs/test/writing-tests
 */
import { expect, test } from "bun:test";
import { be } from "@/editor/texts/be";
import { ru } from "@/editor/texts/ru";
import { createTranslator, type Text } from "@/editor/translator";

/** Finds the names of the values in a text. */
const findNames = (text: string) => text.match(/\{\w+\}/g) ?? [];

test("translates a text with a value and writes dates", () => {
  const day = new Date(2027, 2, 24);
  const lines = (["en", "be", "ru"] as const).map((locale) => {
    const { t, formatDay } = createTranslator(locale);
    return t("The link works until {date}", { date: formatDay(day, true) });
  });
  expect(lines).toEqual([
    "The link works until 24 March 2027",
    "Спасылка працуе да 24 сакавіка 2027 г.",
    "Ссылка работает до 24 марта 2027 г.",
  ]);
});

test("keeps the names of the values in the translations", () => {
  for (const text of Object.keys(ru) as Text[]) {
    expect(findNames(ru[text])).toEqual(findNames(text));
    expect(findNames(be[text])).toEqual(findNames(text));
  }
});
