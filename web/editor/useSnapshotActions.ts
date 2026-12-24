/**
 * @see https://react.dev/reference/react/useEffect
 */
import { useEffect, useState } from "react";
import { showError } from "@/editor/error";
import { getHost, type Snapshot } from "@/editor/host";
import { getActiveLink } from "@/editor/link";
import {
  cleanSnapshots,
  deleteSnapshot,
  purgeSnapshots,
  restoreSnapshot,
  setPinned,
  useSnapshots,
} from "@/editor/snapshots";

/** Time during which a deleted picture can be restored, in milliseconds. */
const RESTORE_DURATION = 10 * 1000;

/** Time during which the panel shows that a link is copied, in milliseconds. */
const COPIED_DURATION = 2 * 1000;

/** Time between two removals of the expired pictures, in milliseconds. */
const CLEAN_INTERVAL = 60 * 60 * 1000;

/** Deleted picture and whether the canvas showed it. */
type DeletedSnapshot = { id: string; wasOpen: boolean };

type SnapshotActionsOptions = {
  /** Tells whether the canvas has anything that a restored picture would replace. */
  canCreate: boolean;
  onOpen: (id: string) => void;
  /** Runs before a picture is deleted. */
  onDelete: (id: string) => void;
};

/**
 * Controls the saved pictures.
 *
 * - copies the link of a picture, pins and deletes it
 * - restores deleted pictures for a limited time and erases them after it
 * - removes the expired pictures at the start and at a regular interval
 */
export function useSnapshotActions({
  canCreate,
  onOpen,
  onDelete,
}: SnapshotActionsOptions) {
  const { openId } = useSnapshots();
  const [deleted, setDeleted] = useState<DeletedSnapshot[]>([]);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    const clean = () =>
      cleanSnapshots().catch((error) =>
        console.error("Failed to remove the expired pictures:", error),
      );
    clean();
    const timer = setInterval(clean, CLEAN_INTERVAL);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (deleted.length === 0) {
      return;
    }
    const timer = setTimeout(() => {
      setDeleted([]);
      purgeSnapshots().catch((error) =>
        console.error("Failed to erase the deleted pictures:", error),
      );
    }, RESTORE_DURATION);
    return () => clearTimeout(timer);
  }, [deleted]);

  useEffect(() => {
    if (!isCopied) {
      return;
    }
    const timer = setTimeout(() => setIsCopied(false), COPIED_DURATION);
    return () => clearTimeout(timer);
  }, [isCopied]);

  /** Copies the link to a shared picture. */
  async function copyLink(snapshot: Snapshot) {
    const link = getActiveLink(snapshot);
    if (!link) {
      return;
    }
    try {
      await getHost().copyText(Promise.resolve(link));
      setIsCopied(true);
    } catch (error) {
      await showError(error, "Failed to copy the link");
    }
  }

  /** Pins or unpins a picture. */
  async function togglePin({ id, isPinned }: Snapshot) {
    try {
      await setPinned(id, !isPinned);
    } catch (error) {
      await showError(error, "Failed to pin the picture");
    }
  }

  /** Removes a picture from the canvas and from the list and offers to restore it. */
  async function removePicture(id: string) {
    onDelete(id);
    try {
      await deleteSnapshot(id);
      setDeleted((current) => [...current, { id, wasOpen: id === openId }]);
    } catch (error) {
      await showError(error, "Failed to delete the picture");
    }
  }

  /** Restores the picture that was deleted last and opens it if the canvas showed it and is empty now. */
  async function restorePicture() {
    const last = deleted[deleted.length - 1];
    if (!last) {
      return;
    }
    setDeleted(deleted.slice(0, -1));
    try {
      await restoreSnapshot(last.id);
      if (last.wasOpen && !canCreate) {
        onOpen(last.id);
      }
    } catch (error) {
      await showError(error, "Failed to restore the picture");
    }
  }

  return {
    hasDeleted: deleted.length > 0,
    isCopied,
    copyLink,
    togglePin,
    removePicture,
    restorePicture,
  };
}
