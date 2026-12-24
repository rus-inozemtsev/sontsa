/**
 * @see https://react.dev/reference/react/useEffectEvent
 */
import {
  type RefObject,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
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
 * - the user has started an action or chosen another picture during the loading — leaves the canvas as it is
 * - checks the picture again after the end of each change
 */
export function useOtherWindows(
  currentRef: RefObject<LoadedScene>,
  requestRef: RefObject<number>,
  isChanging: boolean,
  onLoad: (loaded: LoadedScene) => void,
) {
  /** Number of the last change that can affect the open picture. */
  const [change, setChange] = useState(0);

  const isChangingRef = useRef(isChanging);

  useLayoutEffect(() => {
    isChangingRef.current = isChanging;
  }, [isChanging]);

  const refresh = useEffectEvent(async () => {
    const { scene, shapes } = currentRef.current;
    const request = requestRef.current;
    const isUntouched = () =>
      currentRef.current.scene === scene &&
      currentRef.current.shapes === shapes &&
      requestRef.current === request &&
      !isChangingRef.current;
    const loaded = await loadChangedScene(scene, isUntouched);
    if (!loaded) {
      return;
    }
    if (isUntouched()) {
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
