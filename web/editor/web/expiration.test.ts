/**
 * @see https://bun.sh/docs/test
 */
import { describe, expect, test } from "bun:test";
import type { PictureRecord } from "@/editor/web/database";
import { isExpired } from "@/editor/web/expiration";

const DAY = 24 * 60 * 60 * 1000;
const now = 100 * DAY;
const context = { now, retention: 30, openId: null };

/** Creates a complete picture with the given changes. */
function createPicture(changes: Partial<PictureRecord> = {}): PictureRecord {
  return {
    id: "a",
    createdAt: 0,
    changedAt: now,
    deletedAt: null,
    link: null,
    isPinned: false,
    shapes: [],
    ...changes,
  };
}

describe("isExpired", () => {
  test("counts the retention period from the last change", () => {
    const fresh = createPicture({ changedAt: now - 29 * DAY });
    const old = createPicture({ changedAt: now - 31 * DAY });
    expect(isExpired(fresh, context)).toBe(false);
    expect(isExpired(old, context)).toBe(true);
  });

  test("keeps pinned and open pictures and all pictures without a time limit", () => {
    const old = createPicture({ changedAt: 0 });
    expect(isExpired({ ...old, isPinned: true }, context)).toBe(false);
    expect(isExpired(old, { ...context, openId: "a" })).toBe(false);
    expect(isExpired(old, { ...context, retention: null })).toBe(false);
  });

  test("keeps a deleted picture while it can be restored", () => {
    const deleted = createPicture({ isPinned: true, deletedAt: now - 5000 });
    expect(isExpired(deleted, context)).toBe(false);
    expect(isExpired({ ...deleted, deletedAt: now - DAY }, context)).toBe(true);
  });

  test("erases a picture that was not saved completely", () => {
    const incomplete = createPicture({ shapes: null, changedAt: now - 5000 });
    expect(isExpired(incomplete, context)).toBe(false);
    expect(isExpired({ ...incomplete, changedAt: 0 }, context)).toBe(true);
  });
});
