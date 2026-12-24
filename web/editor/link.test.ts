/**
 * @see https://bun.sh/docs/test
 */
import { expect, test } from "bun:test";
import { getActiveLink } from "@/editor/link";

const LINK = "https://sontsa.test/view/1";
const NOW = Date.parse("2026-12-24T12:00:00Z");

test("a link without a time limit is active", () => {
  expect(getActiveLink({ link: LINK, linkExpiresAt: null }, NOW)).toBe(LINK);
});

test("a link is active until its time limit", () => {
  const before = { link: LINK, linkExpiresAt: "2026-12-24T12:00:01Z" };
  const after = { link: LINK, linkExpiresAt: "2026-12-24T12:00:00Z" };
  expect(getActiveLink(before, NOW)).toBe(LINK);
  expect(getActiveLink(after, NOW)).toBeNull();
});
