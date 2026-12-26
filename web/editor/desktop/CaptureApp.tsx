/**
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code
 */
"use client";

import { useEffect, useEffectEvent } from "react";
import { watchAppearance } from "@/editor/appearance";
import { Button } from "@/editor/components/ui/button";
import { ScrollEndNotice } from "@/editor/desktop/ScrollEndNotice";
import { ScrollStrip } from "@/editor/desktop/ScrollStrip";
import { type Capture, useCapture } from "@/editor/desktop/useCapture";
import { usePictureDrag } from "@/editor/desktop/usePictureDrag";
import { useScrollStrip } from "@/editor/desktop/useScrollStrip";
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
 * - fits a picture of a scrolled window to the width and lets the user scroll it
 * - Enter opens the picture in the editor, Command+C copies it, Escape discards it
 * - a drag of the picture passes it to another app, the keys do nothing during the drag
 * - removes the focus from the buttons for each new picture
 * - tells why a capture with scrolling has ended early
 * - after a failed copy — shows the error between the picture and the buttons
 */
function CaptureDialog({ capture }: { capture: Capture }) {
  const { picture, isCopyFailed, isDragging } = capture;
  const { show, open, copy, discard, drag } = capture;
  const isScrolled = picture?.isScrolled ?? false;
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
      <div
        key={picture?.url}
        tabIndex={isScrolled ? 0 : undefined}
        className={`flex min-h-0 flex-1 justify-center bg-canvas p-4 outline-none focus-visible:ring-3 focus-visible:ring-foreground/30 focus-visible:ring-inset ${isScrolled ? "items-start overflow-y-auto" : "items-center"}`}
      >
        {picture && (
          <img
            src={picture.url}
            style={{ maxWidth: `min(100%, ${picture.width}px)` }}
            alt="Screenshot"
            draggable={false}
            onLoad={show}
            {...dragHandlers}
            className={`border ${isScrolled ? "" : "max-h-full"}`}
          />
        )}
      </div>
      {picture?.end && <ScrollEndNotice reason={picture.end} />}
      {isCopyFailed && (
        <p role="alert" className="ui-error px-4 pt-3">
          The picture was not copied. Try again or open it in the editor.
        </p>
      )}
      <div
        key={`${picture?.url}-buttons`}
        className="flex items-center gap-2 px-4 py-3"
      >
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

/** Renders the strip while a window is captured, and the dialog about a new screenshot otherwise. */
function CaptureWindow() {
  const { strip, close, cancel, finish } = useScrollStrip();
  const capture = useCapture(close);
  return strip ? (
    <ScrollStrip {...strip} onCancel={cancel} onDone={finish} />
  ) : (
    <CaptureDialog capture={capture} />
  );
}

/** Renders the page of the window with the dialog about a new screenshot. */
export function CaptureApp() {
  return useStart(startCapture) ? <CaptureWindow /> : null;
}
