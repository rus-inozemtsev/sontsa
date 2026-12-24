/**
 * @see https://react.dev/reference/react/useEffectEvent
 */
import { type RefObject, useEffect, useEffectEvent, useState } from "react";
import { getHost } from "@/editor/host";
import {
  closeScene,
  type LoadedScene,
  loadChangedScene,
  loadSnapshots,
} from "@/editor/snapshots";

/**
 * Shows the changes that the other windows make to the saved pictures.
 *
 * - updates the list after each change
 * - the open picture could change — waits for the end of the current change and loads the picture again
 * - the canvas has got new changes meanwhile — leaves the canvas as it is
 */
export function useOtherWindows(
  currentRef: RefObject<LoadedScene>,
  isChanging: boolean,
  onLoad: (loaded: LoadedScene) => void,
) {
  /** Number of the last change that can affect the open picture. */
  const [change, setChange] = useState(0);

  const refresh = useEffectEvent(async () => {
    const { scene } = currentRef.current;
    const loaded = await loadChangedScene(scene);
    if (!loaded) {
      return;
    }
    const current = currentRef.current;
    if (current.scene === scene && current.shapes === scene.savedShapes) {
      onLoad(loaded);
    } else {
      closeScene(loaded.scene);
    }
  });

  useEffect(
    () =>
      getHost().storage.watchChanges((id) => {
        loadSnapshots().catch((error) =>
          console.error("Failed to update the list of the pictures:", error),
        );
        if (id === null || id === currentRef.current.scene.id) {
          setChange((current) => current + 1);
        }
      }),
    [currentRef],
  );

  useEffect(() => {
    if (change > 0 && !isChanging) {
      refresh().catch((error) =>
        console.error("Failed to load the changed picture:", error),
      );
    }
  }, [change, isChanging]);
}
