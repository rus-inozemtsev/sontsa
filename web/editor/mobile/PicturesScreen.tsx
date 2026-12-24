/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { useEffect, useRef } from "react";
import { ArrowLeft, Plus } from "lucide-react";
import { Button } from "@/editor/components/ui/button";
import { getHost } from "@/editor/host";
import { IconButton } from "@/editor/mobile/IconButton";
import { PictureCard } from "@/editor/mobile/PictureCard";
import { groupByDay } from "@/editor/snapshotGroups";
import { useSnapshots } from "@/editor/snapshots";
import { useTranslator } from "@/editor/translator";
import type { useSnapshotActions } from "@/editor/useSnapshotActions";
import { AppMenu } from "@/editor/web/AppMenu";

type PicturesScreenProps = {
  actions: ReturnType<typeof useSnapshotActions>;
  canCreate: boolean;
  onCreate: () => void;
  onOpen: (id: string) => void;
  onClose: () => void;
};

/**
 * Renders the saved pictures over the whole screen.
 *
 * - groups the pictures by day from the newest to the oldest
 * - opens a picture, returns to the canvas or starts a new one
 * - offers to restore a deleted picture
 * - moves the focus to the screen when it opens
 */
export function PicturesScreen({
  actions,
  canCreate,
  onCreate,
  onOpen,
  onClose,
}: PicturesScreenProps) {
  const translator = useTranslator();
  const { t } = translator;
  const { snapshots, openId } = useSnapshots();
  const screenRef = useRef<HTMLElement>(null);

  useEffect(() => screenRef.current?.focus(), []);

  return (
    <section
      ref={screenRef}
      tabIndex={-1}
      aria-label={t("Recent pictures")}
      className="absolute inset-0 z-10 flex flex-col bg-background outline-none"
    >
      <header className="flex h-14 shrink-0 items-center gap-1 border-b px-1">
        <IconButton label={t("Close")} Icon={ArrowLeft} onClick={onClose} />
        <h2 className="mr-auto truncate text-base font-semibold">
          {t("Pictures")}
        </h2>
        <IconButton
          label={t("New canvas")}
          Icon={Plus}
          disabled={!canCreate}
          onClick={onCreate}
        />
        <AppMenu isWide={false} isPhone />
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain p-3 pb-20">
        {snapshots.length === 0 && (
          <p className="m-auto max-w-64 text-center text-balance text-muted">
            {getHost().getStorageHint(translator)}
          </p>
        )}
        {groupByDay(snapshots, new Date(), translator).map(
          ({ title, snapshots }) => (
            <section key={title} aria-label={title}>
              <h3 className="pb-2 text-muted">{title}</h3>
              <ul className="grid grid-cols-2 gap-3">
                {snapshots.map((snapshot) => (
                  <PictureCard
                    key={snapshot.id}
                    snapshot={snapshot}
                    isOpen={snapshot.id === openId}
                    onOpen={() =>
                      snapshot.id === openId ? onClose() : onOpen(snapshot.id)
                    }
                    onCopyLink={() => actions.copyLink(snapshot)}
                    onPin={() => actions.togglePin(snapshot)}
                    onDelete={() => actions.removePicture(snapshot.id)}
                  />
                ))}
              </ul>
            </section>
          ),
        )}
      </div>
      <div role="status" className="absolute inset-x-2 bottom-2">
        {actions.hasDeleted && (
          <div className="ui-notice mx-auto">
            {t("Deleted")}
            <Button variant="quiet" onClick={actions.restorePicture}>
              {t("Undo")}
            </Button>
          </div>
        )}
        {actions.isCopied && !actions.hasDeleted && (
          <p className="ui-notice mx-auto h-touch pr-4">{t("Link copied")}</p>
        )}
      </div>
    </section>
  );
}
