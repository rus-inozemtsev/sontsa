"use client";

import { Editor } from "@/editor/Editor";
import { LinkNotice } from "@/editor/LinkNotice";
import { NoticeStack } from "@/editor/NoticeStack";
import { useStart } from "@/editor/useStart";
import { ErrorNotice } from "@/editor/web/ErrorNotice";
import { NarrowWindow } from "@/editor/web/NarrowWindow";
import { startWeb } from "@/editor/web/start";
import { UpdateNotice } from "@/editor/web/UpdateNotice";
import { EDITOR_PATH } from "@/lib/site";

/** Renders the editor in the browser of a computer with its messages. */
export function WebApp() {
  if (!useStart(startWeb)) {
    return null;
  }
  return (
    <>
      <NarrowWindow />
      <div className="h-full max-sm:invisible">
        <Editor />
      </div>
      <NoticeStack>
        <LinkNotice />
        <ErrorNotice />
        <UpdateNotice path={EDITOR_PATH} />
      </NoticeStack>
    </>
  );
}
