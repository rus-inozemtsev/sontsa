"use client";

import { startDesktop } from "@/editor/desktop/start";
import { QuestionDialog } from "@/editor/desktop/QuestionDialog";
import { WindowHeader } from "@/editor/desktop/WindowHeader";
import { Editor } from "@/editor/Editor";
import { LinkNotice } from "@/editor/LinkNotice";
import { NoticeStack } from "@/editor/NoticeStack";
import { useStart } from "@/editor/useStart";

/** Renders the editor inside the desktop app with the header of the window, messages and questions. */
export function DesktopApp() {
  if (!useStart(startDesktop)) {
    return null;
  }
  return (
    <div className="flex h-full flex-col">
      <WindowHeader />
      <div className="min-h-0 flex-1">
        <Editor />
      </div>
      <NoticeStack>
        <LinkNotice />
      </NoticeStack>
      <QuestionDialog />
    </div>
  );
}
