/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorker
 */
import { useEffect, useState } from "react";
import { Button } from "@/editor/components/ui/button";
import { showError } from "@/editor/error";
import { flushSnapshots } from "@/editor/snapshots";
import { finishTextInput } from "@/editor/textInput";
import { NoticeBar } from "@/editor/NoticeBar";
import { activate, watchServiceWorker } from "@/editor/web/serviceWorker";
import { useTranslator } from "@/editor/translator";

/** Runs the service worker of the interface at the given path and shows a button when its new version is ready. */
export function UpdateNotice({ path }: { path: string }) {
  const { t } = useTranslator();
  const [worker, setWorker] = useState<ServiceWorker | null>(null);

  useEffect(() => watchServiceWorker(path, setWorker), [path]);

  /** Saves the changes of the canvas and starts the new version. */
  async function handleUpdate(ready: ServiceWorker) {
    try {
      finishTextInput();
      await flushSnapshots();
      activate(ready);
    } catch (error) {
      await showError(error, "Failed to save the picture before the update");
    }
  }

  return (
    <div role="status">
      {worker && (
        <NoticeBar>
          {t("A new version is ready")}
          <Button variant="secondary" onClick={() => handleUpdate(worker)}>
            {t("Update")}
          </Button>
        </NoticeBar>
      )}
    </div>
  );
}
