/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { Camera, FolderOpen } from "lucide-react";
import { Button } from "@/editor/components/ui/button";
import { Key } from "@/editor/Key";
import { canCapture, captureScreen, chooseFiles } from "@/editor/web/pictures";
import { CAPTURE_KEYS, OPEN_KEYS } from "@/editor/web/shortcuts";

/** Renders the main button of the empty canvas: it captures the screen or opens an image if the browser has no capture. */
export function MainAction() {
  return canCapture() ? (
    <Button variant="primary" onClick={captureScreen}>
      <Camera />
      Capture the screen <Key isHint>{CAPTURE_KEYS}</Key>
    </Button>
  ) : (
    <Button variant="primary" onClick={chooseFiles}>
      <FolderOpen />
      Open an image <Key isHint>{OPEN_KEYS}</Key>
    </Button>
  );
}
