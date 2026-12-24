/**
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code
 */
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { type History, record, redo, undo } from "@/editor/history";
import { IS_MAC, isCommandHeld } from "@/editor/platform";
import type { Shape } from "@/editor/shapes";

/**
 * Returns the history action of a pressed shortcut.
 *
 * - Command or Control with Z — undo
 * - the same with Shift, or Control with Y on Windows — redo
 */
export function getHistoryAction(
  event: Pick<
    KeyboardEvent,
    "code" | "metaKey" | "ctrlKey" | "altKey" | "shiftKey"
  >,
) {
  if (!isCommandHeld(event) || event.altKey) {
    return null;
  }
  if (event.code === "KeyZ") {
    return event.shiftKey ? redo : undo;
  }
  return event.code === "KeyY" && !IS_MAC && !event.shiftKey ? redo : null;
}

/** Tells whether the target of an event is a text field with a text, which has its own history. */
export function isFilledField(target: EventTarget | null) {
  return target instanceof HTMLTextAreaElement && target.value !== "";
}

/**
 * Lets the user undo and redo the changes of the shapes.
 *
 * - starts an empty history for each scene
 * - records the shapes after each finished change
 * - joins the consecutive changes that have the same group
 * - restores the shapes when a shortcut is pressed outside a filled text field
 * - returns the functions that undo and redo, and whether there is anything to undo and redo
 */
export function useHistory(
  scene: object,
  shapes: Shape[],
  isChanging: boolean,
  getGroup: () => number | null,
  onRestore: (shapes: Shape[]) => void,
) {
  const historyRef = useRef<History>({ past: [], present: shapes, future: [] });
  const groupRef = useRef<number | null>(null);
  const sceneRef = useRef(scene);
  const [{ canUndo, canRedo }, setAvailable] = useState({
    canUndo: false,
    canRedo: false,
  });

  /** Replaces the history. */
  function setHistory(history: History) {
    historyRef.current = history;
    setAvailable({
      canUndo: history.past.length > 0,
      canRedo: history.future.length > 0,
    });
  }

  /** Restores the state that a history action returns, unless a change is in progress. */
  function restore(action: typeof undo) {
    if (isChanging) {
      return;
    }
    const history = action(historyRef.current);
    setHistory(history);
    groupRef.current = null;
    onRestore(history.present);
  }

  const recordShapes = useEffectEvent(() => {
    if (scene !== sceneRef.current) {
      sceneRef.current = scene;
      groupRef.current = null;
      setHistory({ past: [], present: shapes, future: [] });
      return;
    }
    const { present } = historyRef.current;
    if (isChanging || shapes === present) {
      return;
    }
    const group = getGroup();
    setHistory(
      record(
        historyRef.current,
        shapes,
        group !== null && group === groupRef.current,
      ),
    );
    groupRef.current = group;
  });

  useEffect(() => {
    recordShapes();
  }, [scene, shapes, isChanging]);

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    const action = getHistoryAction(event);
    if (!action || isFilledField(event.target)) {
      return;
    }
    event.preventDefault();
    restore(action);
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => handleKeyDown(event);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return {
    canUndo,
    canRedo,
    undoChange: () => restore(undo),
    redoChange: () => restore(redo),
  };
}
