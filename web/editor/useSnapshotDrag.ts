/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Document/elementFromPoint
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API/Drag_operations
 * @see https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener#signal
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/blur_event
 * @see https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/buttons
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://react.dev/reference/react/useState
 */
import {
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import { type PointerPosition, isDragStarted } from "@/editor/dragThreshold";
import { getHost } from "@/editor/host";
import { renderSnapshot } from "@/editor/output";

/** Selector of the element that shows the canvas. */
const CANVAS_SELECTOR = "[data-canvas]";

/** Time to wait for the release after a move without a pressed button, in milliseconds. */
const RELEASE_TIMEOUT = 300;

/** Position of the dragged picture and whether it can be dropped there. */
type SnapshotDrag = PointerPosition & { isOverCanvas: boolean };

/** Position of a press and the state of the drag that it has become. */
type Press = PointerPosition & {
  isDragged: boolean;
  /** Tells whether the window has lost the focus during the press. */
  isBlurred: boolean;
  /** Tells whether the drag has left the window. */
  isOutside: boolean;
  /** Timer that stops a press whose release has not come, or null if every move had a pressed button. */
  releaseTimer: number | null;
  /** Picture for other apps, or null if they cannot receive it. */
  picture: Promise<ArrayBuffer | null> | null;
};

/** Receiver of the picture that the system drags over the window. */
type Receiver = {
  /** Takes the position where the button is released, which is outside the window if the drag is accepted or cancelled, and stops the receiver after the last event of the drag. */
  release: (position: SnapshotDrag) => void;
  stop: () => void;
};

/** Transfer of the drag to the system. */
type Transfer = {
  receiver: Receiver;
  /** Tells whether the system has begun the drag. */
  isBegun: boolean;
  /** Position where the button was released before the system answered. */
  releasedAt: SnapshotDrag | null;
};

/** Tells whether the pointer is outside the page of the window. */
function isOutsideWindow({ clientX, clientY }: PointerPosition): boolean {
  return (
    clientX < 0 ||
    clientY < 0 ||
    clientX >= window.innerWidth ||
    clientY >= window.innerHeight
  );
}

/** Returns the position of the pointer and tells whether the canvas is under it. */
function locate({ clientX, clientY }: PointerPosition): SnapshotDrag {
  const target = document.elementFromPoint(clientX, clientY);
  const isOverCanvas = Boolean(target?.closest(CANVAS_SELECTOR));
  return { clientX, clientY, isOverCanvas };
}

/**
 * Receives a picture that the system drags over the window.
 *
 * - accepts it only over the canvas
 * - drop on the canvas — passes the position to the callback
 * - keeps the events away from the handlers of the dropped files
 * - release outside the canvas — waits for the drop or for the leave of the picture that is over the window
 * - release over the canvas that the system has not reported as a drop — counts as a drop
 */
function receiveDrag(onDrop: (position: PointerPosition) => void): Receiver {
  const controller = new AbortController();
  const options = { capture: true, signal: controller.signal };
  let isOverWindow = false;
  let isReleased = false;

  /** Updates the state of the drag and stops the receiver if the drag is over. */
  function update(changes: { isOverWindow?: boolean; isReleased?: boolean }) {
    isOverWindow = changes.isOverWindow ?? isOverWindow;
    isReleased = changes.isReleased ?? isReleased;
    if (isReleased && !isOverWindow) {
      controller.abort();
    }
  }

  /** Passes the position to the callback if it is over the canvas. */
  function drop({ clientX, clientY, isOverCanvas }: SnapshotDrag) {
    if (isOverCanvas) {
      onDrop({ clientX, clientY });
    }
  }

  function release(position: SnapshotDrag) {
    if (controller.signal.aborted) {
      return;
    }
    if (position.isOverCanvas) {
      controller.abort();
      drop(position);
    } else {
      update({ isReleased: true });
    }
  }
  function handleDragOver(event: DragEvent) {
    update({ isOverWindow: true });
    event.stopPropagation();
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = locate(event).isOverCanvas
        ? "copy"
        : "none";
    }
  }
  function handleDrop(event: DragEvent) {
    update({ isOverWindow: false });
    event.stopPropagation();
    event.preventDefault();
    drop(locate(event));
  }
  window.addEventListener("dragover", handleDragOver, options);
  window.addEventListener(
    "dragleave",
    () => update({ isOverWindow: false }),
    options,
  );
  window.addEventListener("drop", handleDrop, options);

  return {
    release,
    stop: () => controller.abort(),
  };
}

/**
 * Lets the user drag a saved picture from the list to the canvas or to another app.
 *
 * - starts after the pointer passes the threshold, except for a touch, which scrolls the list
 * - directs all pointer events to the picture during the drag
 * - renders the picture if other apps can receive it
 * - the pointer leaves the window or the window loses the focus — transfers the drag to the system
 * - release over the canvas — passes the position to the callback
 * - release in another place of the window or Escape — cancels the drag
 * - ignores the click that ends a drag
 */
export function useSnapshotDrag(
  id: string,
  onDrop: (position: PointerPosition) => void,
) {
  const pressRef = useRef<Press | null>(null);
  const transferRef = useRef<Transfer | null>(null);
  const isClickIgnoredRef = useRef(false);
  const [drag, setDrag] = useState<SnapshotDrag | null>(null);
  const isDragging = drag !== null;

  /** Finishes the drag inside the window. */
  function stop() {
    pressRef.current = null;
    setDrag(null);
  }

  /** Stops receiving the picture that the system drags. */
  function endTransfer() {
    transferRef.current?.receiver.stop();
    transferRef.current = null;
  }

  /** Finishes the drag inside the window and passes the position to the callback if it is over the canvas. */
  function drop({ clientX, clientY, isOverCanvas }: SnapshotDrag) {
    stop();
    if (isOverCanvas) {
      onDrop({ clientX, clientY });
    }
  }

  /** Renders the picture for other apps. Returns null if the rendering has failed. */
  async function prepare(): Promise<ArrayBuffer | null> {
    try {
      return await renderSnapshot(id);
    } catch (error) {
      console.error("Failed to prepare the picture:", error);
      return null;
    }
  }

  /**
   * Transfers the drag to the system.
   *
   * - waits for the picture and does nothing more if the press is over or the pointer is back in the window
   * - the system has begun the drag — finishes the one inside the window
   * - the system has not begun it — goes on inside the window or, unless it is cancelled, finishes with the release that came in the meantime
   */
  async function transfer(press: Press) {
    const { dragPicture } = getHost();
    const picture = await press.picture;
    if (
      !dragPicture ||
      !picture ||
      pressRef.current !== press ||
      !press.isOutside ||
      transferRef.current
    ) {
      return;
    }
    const receiver = receiveDrag(onDrop);
    const current: Transfer = { receiver, isBegun: false, releasedAt: null };
    transferRef.current = current;
    try {
      current.isBegun = await dragPicture(picture);
    } catch (error) {
      console.error("Failed to drag the picture:", error);
    }
    if (current.isBegun) {
      stop();
      if (current.releasedAt) {
        receiver.release(current.releasedAt);
      }
    } else {
      endTransfer();
      if (current.releasedAt && pressRef.current === press) {
        drop(current.releasedAt);
      }
    }
  }

  /** Remembers whether the drag has left the window and transfers it to the system when it leaves. */
  function setOutside(press: Press, isOutside: boolean) {
    const isLeaving = isOutside && !press.isOutside;
    press.isOutside = isOutside;
    if (isLeaving) {
      transfer(press);
    }
  }

  useEffect(
    () => () => {
      pressRef.current = null;
      endTransfer();
    },
    [],
  );

  const handleBlur = useEffectEvent(() => {
    const { current } = pressRef;
    if (current) {
      current.isBlurred = true;
      setOutside(current, true);
    }
  });

  useEffect(() => {
    if (!isDragging) {
      return;
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        stop();
      }
    }
    window.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("blur", handleBlur);
    return () => {
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("blur", handleBlur);
    };
  }, [isDragging]);

  /** Stops a press if its release does not come before the timeout. */
  function awaitRelease(press: Press) {
    press.releaseTimer ??= window.setTimeout(() => {
      if (pressRef.current === press) {
        stop();
      }
    }, RELEASE_TIMEOUT);
  }

  /**
   * Follows the pointer during a press.
   *
   * - starts the drag after the pointer passes the threshold
   * - remembers whether the pointer has left the window
   * - move with a pressed button — updates the position of the drag
   * - move without a pressed button — waits for the release
   */
  function follow(event: PointerEvent) {
    const press = pressRef.current;
    if (!press) {
      return;
    }
    if (event.buttons === 0) {
      awaitRelease(press);
    }
    if (!press.isDragged) {
      if (!isDragStarted(press, event)) {
        return;
      }
      press.isDragged = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      isClickIgnoredRef.current = true;
      if (getHost().dragPicture) {
        press.picture = prepare();
      }
    }
    setOutside(press, press.isBlurred || isOutsideWindow(event));
    if (event.buttons !== 0) {
      setDrag(locate(event));
    }
  }

  const handlers = {
    onPointerDown(event: PointerEvent) {
      isClickIgnoredRef.current = false;
      endTransfer();
      if (event.button === 0 && event.pointerType !== "touch") {
        pressRef.current = {
          clientX: event.clientX,
          clientY: event.clientY,
          isDragged: false,
          isBlurred: false,
          isOutside: false,
          releaseTimer: null,
          picture: null,
        };
      }
    },
    onPointerMove: follow,
    onPointerLeave: follow,
    onPointerUp(event: PointerEvent) {
      const { current } = transferRef;
      window.clearTimeout(pressRef.current?.releaseTimer ?? undefined);
      if (current && !current.isBegun) {
        current.releasedAt = locate(event);
      } else if (pressRef.current?.isDragged) {
        drop(locate(event));
      } else {
        current?.receiver.release(locate(event));
        stop();
      }
    },
    onPointerCancel: stop,
    onClickCapture(event: MouseEvent) {
      if (isClickIgnoredRef.current) {
        isClickIgnoredRef.current = false;
        event.preventDefault();
        event.stopPropagation();
      }
    },
  };

  return { drag, handlers };
}
