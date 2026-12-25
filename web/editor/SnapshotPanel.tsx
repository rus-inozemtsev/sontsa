/**
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView
 */
import {
  type KeyboardEvent,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import { Check, Plus, Undo2 } from "lucide-react";
import { Button } from "@/editor/components/ui/button";
import { getHost, type Snapshot } from "@/editor/host";
import { IS_MAC, isCommandHeld } from "@/editor/platform";
import { SidebarToggle } from "@/editor/SidebarToggle";
import { groupByDay } from "@/editor/snapshotGroups";
import { SnapshotItem } from "@/editor/SnapshotItem";
import type { PointerPosition } from "@/editor/useSnapshotDrag";
import { useSnapshots } from "@/editor/snapshots";
import { useSnapshotActions } from "@/editor/useSnapshotActions";
import { useTranslator } from "@/editor/translator";
import { WithTooltip } from "@/editor/WithTooltip";

/** Offsets by which the arrow keys move the focus in the list. */
const STEPS: Record<string, number> = {
  ArrowUp: -1,
  ArrowDown: 1,
  Home: -Infinity,
  End: Infinity,
};

type SnapshotPanelProps = {
  isWide: boolean;
  canCreate: boolean;
  onToggle: () => void;
  onCreate: () => void;
  onOpen: (id: string) => void;
  onAdd: (id: string, position?: PointerPosition) => void;
  onDelete: (id: string) => void;
};

/**
 * Renders the side panel with the saved pictures and the menu.
 *
 * - wide form — shows large pictures with their times and buttons
 * - compact form — shows small pictures and the icon of the menu
 * - toolbar inside the panel — shows the buttons that change the width and start an empty canvas
 * - groups the pictures by day from the newest to the oldest
 * - moves the focus with the arrow keys, opens, pins and deletes the focused picture, adds it to the canvas and copies its link
 * - restores deleted pictures for a limited time and erases them after it
 * - removes the expired pictures at the start and at a regular interval
 * - Command or Control with B — makes the panel wide or compact and moves the focus to the wide list
 * - Escape — returns the focus to the canvas
 */
export function SnapshotPanel({
  isWide,
  canCreate,
  onToggle,
  onCreate,
  onOpen,
  onAdd,
  onDelete,
}: SnapshotPanelProps) {
  const { components, newKeys, getStorageHint, hasOuterToolbar } = getHost();
  const translator = useTranslator();
  const { t } = translator;
  const { PictureActions, Menu } = components;
  const { snapshots, openId } = useSnapshots();
  const listRef = useRef<HTMLDivElement>(null);
  const isFocusRequestedRef = useRef(false);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [addedId, setAddedId] = useState<string | null>(null);

  const {
    hasDeleted,
    isCopied,
    copyLink,
    togglePin,
    removePicture,
    restorePicture,
  } = useSnapshotActions({ canCreate, onOpen, onDelete });

  /** Picture that the Tab key reaches: the focused one, the open one or the first one. */
  const reachable =
    snapshots.find(({ id }) => id === focusedId) ??
    snapshots.find(({ id }) => id === openId) ??
    snapshots[0];

  /** Returns the button of a picture. */
  function getButton(id: string | undefined) {
    return listRef.current?.querySelector<HTMLElement>(
      `[data-snapshot="${id}"]`,
    );
  }

  const handleGlobalKeyDown = useEffectEvent(
    (event: globalThis.KeyboardEvent) => {
      if (
        event.code !== "KeyB" ||
        !isCommandHeld(event) ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      event.preventDefault();
      if (!event.repeat) {
        isFocusRequestedRef.current = !isWide;
        onToggle();
      }
    },
  );

  useEffect(() => {
    const listener = (event: globalThis.KeyboardEvent) =>
      handleGlobalKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  const focusList = useEffectEvent(() => {
    if (isWide && isFocusRequestedRef.current) {
      getButton(reachable?.id)?.focus();
    }
    isFocusRequestedRef.current = false;
  });

  useEffect(() => {
    focusList();
  }, [isWide]);

  const showOpenPicture = useEffectEvent(() =>
    getButton(openId ?? undefined)?.scrollIntoView({ block: "nearest" }),
  );

  useEffect(() => {
    showOpenPicture();
  }, [openId, isWide]);

  /** Adds a picture to the canvas and marks it in the list for a short time. */
  function handleAdd(id: string, position?: PointerPosition) {
    setAddedId(id);
    onAdd(id, position);
  }

  /** Deletes a picture and moves the focus from it to the next one. */
  function handleDelete({ id }: Snapshot) {
    const button = getButton(id);
    if (button && button === document.activeElement) {
      const index = snapshots.findIndex((snapshot) => snapshot.id === id);
      const next = snapshots[index + 1] ?? snapshots[index - 1];
      getButton(next?.id)?.focus();
    }
    removePicture(id);
  }

  /**
   * Handles a key pressed in the panel.
   *
   * - Command or Control with Z — restores the last deleted picture
   * - Escape — moves the focus away
   * - arrow keys, Home and End — move the focus in the list
   * - A — adds the focused picture to the canvas
   * - P, L and Delete — change the focused picture
   * - keeps the handled keys away from the canvas
   */
  function handleKeyDown(event: KeyboardEvent) {
    const isCommand = isCommandHeld(event);
    if (isCommand && event.code === "KeyZ" && hasDeleted) {
      event.preventDefault();
      event.stopPropagation();
      if (!event.shiftKey && !event.altKey && !event.repeat) {
        restorePicture();
      }
      return;
    }
    if (event.key === "Escape") {
      event.stopPropagation();
      (document.activeElement as HTMLElement | null)?.blur();
      return;
    }
    const index = snapshots.findIndex(
      ({ id }) => getButton(id) === document.activeElement,
    );
    const snapshot = snapshots[index];
    const isDelete = event.key === "Backspace" || event.key === "Delete";
    if (
      !snapshot ||
      event.altKey ||
      event.shiftKey ||
      (isCommand ? !isDelete : event.metaKey || event.ctrlKey)
    ) {
      return;
    }
    const step = STEPS[event.key];
    if (step) {
      const target = Math.min(snapshots.length - 1, Math.max(0, index + step));
      getButton(snapshots[target].id)?.focus();
    } else if (isDelete) {
      if (!event.repeat) {
        handleDelete(snapshot);
      }
    } else if (event.code === "KeyA") {
      if (!event.repeat) {
        handleAdd(snapshot.id);
      }
    } else if (event.code === "KeyP") {
      togglePin(snapshot);
    } else if (event.code === "KeyL") {
      copyLink(snapshot);
    } else {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  const compactWidth = hasOuterToolbar ? "w-12" : "w-22";
  const overlayTop = IS_MAC ? "max-lg:top-11" : "max-lg:top-13";
  const overlayClass = hasOuterToolbar
    ? `max-lg:bottom-0 max-lg:h-auto max-lg:border-y max-lg:pt-2 ${overlayTop}`
    : "max-lg:inset-y-0";

  return (
    <div
      className={`shrink-0 ${isWide ? `w-sidebar ${hasOuterToolbar ? "max-lg:w-12" : "max-lg:w-22"}` : compactWidth}`}
    >
      <aside
        className={`flex h-full flex-col gap-1 px-2 pb-3 ${isWide ? `w-sidebar max-lg:absolute max-lg:left-0 max-lg:z-10 max-lg:rounded-r-panel max-lg:border-r max-lg:bg-surface max-lg:shadow-lg ${overlayClass}` : ""} ${hasOuterToolbar && IS_MAC ? "" : "pt-2"}`}
      >
        <section
          aria-label={t("Recent pictures")}
          className="flex min-h-0 flex-1 flex-col gap-1"
          onKeyDown={handleKeyDown}
        >
          {hasOuterToolbar ? (
            isWide && (
              <h2 className="flex h-control shrink-0 items-center px-2 font-medium">
                {t("Pictures")}
              </h2>
            )
          ) : (
            <header
              className={`flex shrink-0 items-center px-1 ${isWide ? "gap-2" : "pointer-coarse:flex-col"}`}
            >
              <SidebarToggle isWide={isWide} onToggle={onToggle} />
              {isWide && (
                <h2 className="mr-auto truncate font-medium">
                  {t("Pictures")}
                </h2>
              )}
              <WithTooltip label={t("New canvas")} keys={newKeys}>
                <Button
                  variant="quiet"
                  size="icon"
                  aria-label={t("New canvas")}
                  disabled={!canCreate}
                  onClick={onCreate}
                >
                  <Plus />
                </Button>
              </WithTooltip>
            </header>
          )}
          {PictureActions && <PictureActions isWide={isWide} />}
          <div
            ref={listRef}
            className={`flex min-h-0 flex-1 flex-col overflow-y-auto scrollbar-none ${isWide ? "gap-4" : hasOuterToolbar ? "-mx-2 -mt-1 gap-1 px-2 pt-1.5" : "gap-3 pt-1"}`}
          >
            {snapshots.length === 0 && isWide && (
              <p className="m-auto max-w-48 text-center text-balance text-muted">
                {getStorageHint(translator)}
              </p>
            )}
            {groupByDay(snapshots, new Date(), translator).map(
              ({ title, snapshots }) => (
                <section key={title} aria-label={title}>
                  {isWide && (
                    <h3 className="px-2 pt-1 pb-1.5 text-xs text-faint">
                      {title}
                    </h3>
                  )}
                  <ul className="flex flex-col gap-1">
                    {snapshots.map((snapshot) => (
                      <SnapshotItem
                        key={snapshot.id}
                        snapshot={snapshot}
                        isWide={isWide}
                        isOpen={snapshot.id === openId}
                        isReachable={snapshot === reachable}
                        onFocus={() => setFocusedId(snapshot.id)}
                        isBlinking={snapshot.id === addedId}
                        onOpen={() => onOpen(snapshot.id)}
                        onDrop={(position) => handleAdd(snapshot.id, position)}
                        onBlinkEnd={() => setAddedId(null)}
                        onCopyLink={() => copyLink(snapshot)}
                        onPin={() => togglePin(snapshot)}
                        onDelete={() => handleDelete(snapshot)}
                      />
                    ))}
                  </ul>
                </section>
              ),
            )}
          </div>
          <div role="status" className={isWide ? "" : "mx-auto"}>
            {hasDeleted &&
              (isWide ? (
                <div className="ui-notice w-full max-w-full justify-between">
                  {t("Deleted")}
                  <Button variant="quiet" onClick={restorePicture}>
                    {t("Undo")}
                  </Button>
                </div>
              ) : (
                <WithTooltip
                  label={t("Restore the deleted picture")}
                  side="right"
                >
                  <Button
                    variant="secondary"
                    size="icon"
                    aria-label={t("Restore the deleted picture")}
                    className={
                      hasOuterToolbar ? "size-8 pointer-coarse:size-touch" : ""
                    }
                    onClick={restorePicture}
                  >
                    <Undo2 />
                  </Button>
                </WithTooltip>
              ))}
            {isCopied &&
              (isWide ? (
                <p className="px-2 py-1.5">{t("Link copied")}</p>
              ) : (
                <Check aria-label={t("Link copied")} className="my-2 size-4" />
              ))}
          </div>
        </section>
        <Menu isWide={isWide} />
      </aside>
    </div>
  );
}
