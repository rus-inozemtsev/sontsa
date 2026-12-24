"use client";

import { LinkNotice } from "@/editor/LinkNotice";
import { MobileEditor } from "@/editor/mobile/MobileEditor";
import { useStart } from "@/editor/useStart";
import { ErrorNotice } from "@/editor/web/ErrorNotice";
import { startWeb } from "@/editor/web/start";
import { UpdateNotice } from "@/editor/web/UpdateNotice";
import { MOBILE_PATH } from "@/lib/site";

/** Renders the editor for phones with its messages above the tools. */
export function MobileApp() {
  if (!useStart(startWeb)) {
    return null;
  }
  return (
    <div className="relative h-full">
      <MobileEditor />
      <div className="pointer-events-none absolute inset-x-2 bottom-28 z-30 flex flex-col gap-2">
        <LinkNotice />
        <ErrorNotice />
        <UpdateNotice path={MOBILE_PATH} />
      </div>
    </div>
  );
}
