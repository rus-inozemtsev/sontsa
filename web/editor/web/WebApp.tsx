"use client";

import { Editor } from "@/editor/Editor";
import { LinkNotice } from "@/editor/LinkNotice";
import { NoticeStack } from "@/editor/NoticeStack";
import { useStart } from "@/editor/useStart";
import { ErrorNotice } from "@/editor/web/ErrorNotice";
import { startWeb } from "@/editor/web/start";
import { UpdateNotice } from "@/editor/web/UpdateNotice";

/** Renders the editor in the browser with its messages. */
export function WebApp() {
  if (!useStart(startWeb)) {
    return null;
  }
  return (
    <>
      <Editor />
      <NoticeStack>
        <LinkNotice />
        <ErrorNotice />
        <UpdateNotice />
      </NoticeStack>
    </>
  );
}
