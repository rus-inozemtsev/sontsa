"use client";

import { startDesktop } from "@/editor/desktop/start";
import { QuestionDialog } from "@/editor/desktop/QuestionDialog";
import { Editor } from "@/editor/Editor";
import { LinkNotice } from "@/editor/LinkNotice";
import { NoticeStack } from "@/editor/NoticeStack";
import { useStart } from "@/editor/useStart";

/** Renders the editor inside the desktop app with its messages and questions. */
export function DesktopApp() {
  if (!useStart(startDesktop)) {
    return null;
  }
  return (
    <>
      <Editor />
      <NoticeStack>
        <LinkNotice />
      </NoticeStack>
      <QuestionDialog />
    </>
  );
}
