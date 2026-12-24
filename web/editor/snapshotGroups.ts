import type { Snapshot } from "@/editor/host";
import type { Translator } from "@/editor/translator";

/** Pictures of the same day with the name of the day. */
export type SnapshotGroup = { title: string; snapshots: Snapshot[] };

/** Returns the name of the day of a moment: today, yesterday or a date, with the year if it is not the current one. */
function getDayTitle(date: Date, now: Date, { t, formatDay }: Translator) {
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === now.toDateString()) {
    return t("Today");
  }
  if (date.toDateString() === yesterday.toDateString()) {
    return t("Yesterday");
  }
  return formatDay(date, date.getFullYear() !== now.getFullYear());
}

/** Sorts pictures from the newest to the oldest. */
export function sortSnapshots(snapshots: Snapshot[]) {
  return [...snapshots].sort(
    (first, second) =>
      Date.parse(second.createdAt) - Date.parse(first.createdAt) ||
      second.id.localeCompare(first.id, "en", { numeric: true }),
  );
}

/** Joins sorted pictures of the same day into groups. */
export function groupByDay(
  snapshots: Snapshot[],
  now: Date,
  translator: Translator,
) {
  const groups: SnapshotGroup[] = [];
  for (const snapshot of snapshots) {
    const title = getDayTitle(new Date(snapshot.createdAt), now, translator);
    const last = groups[groups.length - 1];
    if (last?.title === title) {
      last.snapshots.push(snapshot);
    } else {
      groups.push({ title, snapshots: [snapshot] });
    }
  }
  return groups;
}
