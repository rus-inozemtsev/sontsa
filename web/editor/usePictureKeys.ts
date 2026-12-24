/**
 * @see https://react.dev/reference/react/useEffectEvent
 */
import { useEffect, useEffectEvent } from "react";
import { getHost } from "@/editor/host";
import { isCommandHeld } from "@/editor/platform";
import { useSnapshots } from "@/editor/snapshots";

/** Offsets in the list of the pictures of the keys that open another picture. */
const PICTURE_OFFSETS: Record<string, number> = { ArrowUp: -1, ArrowDown: 1 };

type PictureKeysOptions = {
  /** Tells whether the canvas has anything that a new picture would replace. */
  canCreate: boolean;
  onCreate: () => void;
  onOpen: (id: string) => void;
};

/**
 * Handles the shortcuts of the saved pictures.
 *
 * - shortcut of the environment — starts an empty scene
 * - Command or Control with an arrow key — opens a newer or an older picture, or the newest one if the canvas shows no saved picture
 */
export function usePictureKeys({
  canCreate,
  onCreate,
  onOpen,
}: PictureKeysOptions) {
  const { snapshots, openId } = useSnapshots();

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (getHost().isNewShortcut(event)) {
      event.preventDefault();
      if (canCreate && !event.repeat) {
        onCreate();
      }
      return;
    }
    if (!isCommandHeld(event) || event.altKey || event.shiftKey) {
      return;
    }
    const offset = PICTURE_OFFSETS[event.key];
    if (!offset || event.target instanceof HTMLTextAreaElement) {
      return;
    }
    event.preventDefault();
    const index = snapshots.findIndex(({ id }) => id === openId);
    const next = index < 0 ? snapshots[0] : snapshots[index + offset];
    if (next) {
      onOpen(next.id);
    }
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => handleKeyDown(event);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
