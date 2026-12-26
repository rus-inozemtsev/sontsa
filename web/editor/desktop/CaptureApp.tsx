/**
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code
 */
"use client";

import { useEffect, useEffectEvent } from "react";
import { watchAppearance } from "@/editor/appearance";
import { Button } from "@/editor/components/ui/button";
import { type Capture, useCapture } from "@/editor/desktop/useCapture";
import { usePictureDrag } from "@/editor/desktop/usePictureDrag";
import { Key } from "@/editor/Key";
import { isCommandHeld } from "@/editor/platform";
import { useStart } from "@/editor/useStart";

/** Prepares the page of the dialog. */
function startCapture() {
  watchAppearance(() => {});
}

/** Tells whether the pressed keys belong to a button that has the focus. */
function isButtonKey({ code, target }: KeyboardEvent) {
  return code === "Enter" && target instanceof HTMLButtonElement;
}

/**
 * Renders the dialog about a new screenshot.
 *
 * - shows the whole picture and never makes it larger than it is on the screen
 * - Enter opens the picture in the editor, Command+C copies it, Escape discards it
 * - a drag of the picture passes it to another app, the keys do nothing during the drag
 * - removes the focus from the buttons for each new picture
 * - after a failed copy — shows the error between the picture and the buttons
 */
function CaptureDialog({ capture }: { capture: Capture }) {
  const { picture, isCopyFailed, isDragging } = capture;
  const { show, open, copy, discard, drag } = capture;
  const dragHandlers = usePictureDrag(drag);

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (isDragging || event.repeat || isButtonKey(event)) {
      return;
    }
    const isCopy = event.code === "KeyC" && isCommandHeld(event);
    const run = isCopy
      ? copy
      : { Enter: open, NumpadEnter: open, Escape: discard }[event.code];
    if (run) {
      event.preventDefault();
      run();
    }
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  return (
    <div className="flex h-full flex-col bg-background text-sm text-foreground select-none">
      <header className="window-header">
        <span className="window-name">Sontsa</span>
      </header>
      <div className="flex min-h-0 flex-1 items-center justify-center bg-canvas p-4">
        {picture && (
          <img
            key={picture.url}
            src={picture.url}
            style={{ maxWidth: `min(100%, ${picture.width}px)` }}
            alt="Screenshot"
            draggable={false}
            onLoad={show}
            {...dragHandlers}
            className="max-h-full border"
          />
        )}
      </div>
      {isCopyFailed && (
        <p role="alert" className="ui-error px-4 pt-3">
          The picture was not copied. Try again or open it in the editor.
        </p>
      )}
      <div key={picture?.url} className="flex items-center gap-2 px-4 py-3">
        <Button variant="quiet" className="mr-auto -ml-3" onClick={discard}>
          Discard <Key>Esc</Key>
        </Button>
        <Button variant="secondary" onClick={copy}>
          Copy <Key>⌘C</Key>
        </Button>
        <Button variant="primary" onClick={open}>
          Open in editor <Key>Enter</Key>
        </Button>
      </div>
    </div>
  );
}

/** Connects the dialog about a new screenshot to the app. */
function CaptureWindow() {
  return <CaptureDialog capture={useCapture()} />;
}

/** Renders the page of the window with the dialog about a new screenshot. */
export function CaptureApp() {
  return useStart(startCapture) ? <CaptureWindow /> : null;
}
