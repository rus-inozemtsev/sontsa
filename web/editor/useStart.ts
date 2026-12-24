/**
 * @see https://react.dev/reference/react/useSyncExternalStore#adding-support-for-server-rendering
 */
import { useSyncExternalStore } from "react";

/** Preparations that have run. */
const started = new Set<() => void>();

/** Runs a preparation in the browser once and returns true. */
function runOnce(start: () => void) {
  if (!started.has(start)) {
    started.add(start);
    start();
  }
  return true;
}

/** Runs the preparation of the editor in the browser and tells whether the editor can be rendered. */
export function useStart(start: () => void) {
  return useSyncExternalStore(
    () => () => {},
    () => runOnce(start),
    () => false,
  );
}
