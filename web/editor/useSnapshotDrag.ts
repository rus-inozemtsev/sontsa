/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Document/elementFromPoint
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API/Drag_operations
 * @see https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener#signal
 * @see https://react.dev/reference/react/useState
 */
import {
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { type PointerPosition, isDragStarted } from "@/editor/dragThreshold";
import { getHost, type Host } from "@/editor/host";
import { renderSnapshot } from "@/editor/output";

/** Selector of the element that shows the canvas. */
const CANVAS_SELECTOR = "[data-canvas]";

/** Position of the dragged picture and whether it can be dropped there. */
type SnapshotDrag = PointerPosition & { isOverCanvas: boolean };

/** Position of a press and whether it has become a drag. */
type Press = PointerPosition & { isDragged: boolean };

/** Receiver of the picture that the system drags over the window. */
type Receiver = {
  /** Takes the position where the button is released, which is outside the window if the drag is accepted or cancelled, and stops the receiver after the last event of the drag. */
  release: (position: SnapshotDrag) => void;
  stop: () => void;
};

/** Transfer of the drag to the system: the receiver of the picture and the position where the button was released before the system answered. */
type Transfer = { receiver: Receiver; releasedAt: SnapshotDrag | null };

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
 * - renders the picture and transfers the drag to the system if other apps can receive it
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

  /**
   * Transfers the drag to the system.
   *
   * - renders the picture and does nothing more if the press is over
   * - the system has begun the drag — finishes the one inside the window
   * - the system has not begun it — goes on inside the window or finishes with the release that came in the meantime
   */
  async function transfer(
    press: Press,
    dragPicture: NonNullable<Host["dragPicture"]>,
  ) {
    const picture = await renderSnapshot(id);
    if (pressRef.current !== press) {
      return;
    }
    const receiver = receiveDrag(onDrop);
    const current: Transfer = { receiver, releasedAt: null };
    transferRef.current = current;
    let isBegun = false;
    try {
      isBegun = await dragPicture(picture);
    } finally {
      if (isBegun) {
        stop();
        if (current.releasedAt) {
          receiver.release(current.releasedAt);
        }
      } else {
        endTransfer();
        if (current.releasedAt) {
          drop(current.releasedAt);
        }
      }
    }
  }

  useEffect(
    () => () => {
      pressRef.current = null;
      endTransfer();
    },
    [],
  );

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
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [isDragging]);

  /** Starts the drag after the pointer passes the threshold and updates its position. */
  function follow(event: PointerEvent) {
    const press = pressRef.current;
    if (!press) {
      return;
    }
    if (event.buttons === 0) {
      stop();
      return;
    }
    if (!press.isDragged) {
      if (!isDragStarted(press, event)) {
        return;
      }
      press.isDragged = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      isClickIgnoredRef.current = true;
      const { dragPicture } = getHost();
      if (dragPicture) {
        transfer(press, dragPicture).catch((error) =>
          console.error("Failed to drag the picture:", error),
        );
      }
    }
    setDrag(locate(event));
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
        };
      }
    },
    onPointerMove: follow,
    onPointerLeave: follow,
    onPointerUp(event: PointerEvent) {
      const { current } = transferRef;
      if (!pressRef.current?.isDragged) {
        current?.receiver.release(locate(event));
        stop();
      } else if (current) {
        current.releasedAt = locate(event);
      } else {
        drop(locate(event));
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
