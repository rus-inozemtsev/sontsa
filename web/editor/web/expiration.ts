import type { PictureRecord } from "@/editor/web/database";

/** Time after which a deleted or incomplete picture is erased, in milliseconds. */
const TRASH_LIFETIME = 60 * 1000;

/** Length of a day in milliseconds. */
const DAY = 24 * 60 * 60 * 1000;

/** Moment, retention period in days and the id of the open picture. */
type ExpirationContext = {
  now: number;
  retention: number | null;
  openId: string | null;
};

/**
 * Tells whether a picture has to be erased.
 *
 * - open picture — no
 * - deleted or incomplete picture — after the time during which it can be restored or completed
 * - pinned picture or no time limit — no
 * - otherwise — after the retention period since the last change
 */
export function isExpired(
  picture: PictureRecord,
  { now, retention, openId }: ExpirationContext,
) {
  if (picture.deletedAt !== null) {
    return now - picture.deletedAt > TRASH_LIFETIME;
  }
  if (picture.id === openId) {
    return false;
  }
  if (picture.shapes === null) {
    return now - picture.changedAt > TRASH_LIFETIME;
  }
  if (picture.isPinned || retention === null) {
    return false;
  }
  return now - picture.changedAt > retention * DAY;
}
