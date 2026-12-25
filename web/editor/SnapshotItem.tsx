/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img#loading
 * @see https://react.dev/reference/react-dom/createPortal
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { ImageIcon, Link, Pin, Trash2 } from "lucide-react";
import { Button } from "@/editor/components/ui/button";
import { getHost, type Snapshot } from "@/editor/host";
import { getActiveLink } from "@/editor/link";
import {
  type PointerPosition,
  useSnapshotDrag,
} from "@/editor/useSnapshotDrag";
import { useTranslator } from "@/editor/translator";
import { WithTooltip } from "@/editor/WithTooltip";

type SnapshotItemProps = {
  snapshot: Snapshot;
  isWide: boolean;
  isOpen: boolean;
  isReachable: boolean;
  isBlinking: boolean;
  onFocus: () => void;
  onOpen: () => void;
  onDrop: (position: PointerPosition) => void;
  onBlinkEnd: () => void;
  onCopyLink: () => void;
  onPin: () => void;
  onDelete: () => void;
};

type ItemButtonProps = {
  title: string;
  isPressed?: boolean;
  onClick: () => void;
  children: ReactNode;
};

/** Renders a small button of a picture. The keyboard reaches its action through the picture. */
function ItemButton({ title, isPressed, onClick, children }: ItemButtonProps) {
  return (
    <WithTooltip label={title}>
      <Button
        variant="quiet"
        size="icon-small"
        tabIndex={-1}
        aria-label={title}
        aria-pressed={isPressed}
        onClick={onClick}
      >
        {children}
      </Button>
    </WithTooltip>
  );
}

/**
 * Renders a picture in the list.
 *
 * - shows the thumbnail and highlights the open picture
 * - compact form next to the toolbar above the panel — shows a square thumbnail
 * - wide form — shows the time and the buttons next to the thumbnail
 * - shows the marks of a shared and of a pinned picture
 * - can be dragged to the canvas, its thumbnail follows the pointer
 * - blinks after it is added to the canvas
 * - opens the picture, copies its link, pins or deletes it
 */
export function SnapshotItem({
  snapshot,
  isWide,
  isOpen,
  isReachable,
  isBlinking,
  onFocus,
  onOpen,
  onDrop,
  onBlinkEnd,
  onCopyLink,
  onPin,
  onDelete,
}: SnapshotItemProps) {
  const { t, formatTime } = useTranslator();
  const { id, createdAt, isPinned, thumbnailUrl } = snapshot;
  const link = getActiveLink(snapshot);
  const { drag, handlers } = useSnapshotDrag(onDrop);
  const time = formatTime(new Date(createdAt));
  const isSquare = !isWide && getHost().hasOuterToolbar;
  const states = [link && t("shared"), isPinned && t("pinned")].filter(Boolean);
  const button = (
    <button
      type="button"
      data-snapshot={id}
      tabIndex={isReachable ? 0 : -1}
      aria-label={[t("Picture"), time, ...states].join(", ")}
      aria-current={isOpen}
      onFocus={onFocus}
      onClick={onOpen}
      onAnimationEnd={onBlinkEnd}
      className={`flex items-center justify-center overflow-hidden rounded-md border bg-canvas outline-none focus-visible:ring-3 focus-visible:ring-foreground/30 ${isSquare ? "size-8 pointer-coarse:size-touch" : "w-full aspect-16/10"} ${isOpen && !isWide ? "border-foreground" : ""} ${isOpen && isSquare ? "border-2 p-0.5" : ""} ${isBlinking ? "animate-added" : ""}`}
    >
      {thumbnailUrl ? (
        <img
          src={thumbnailUrl}
          alt=""
          loading="lazy"
          draggable={false}
          className={`size-full ${isWide ? "object-contain" : "object-cover"}`}
        />
      ) : (
        <ImageIcon className={`text-muted ${isWide ? "size-6" : "size-4"}`} />
      )}
    </button>
  );
  return (
    <li
      {...handlers}
      className={`group rounded-control select-none hover:bg-hover ${isWide ? "p-1.5" : isSquare ? "" : "p-1"} ${isOpen ? "bg-selected" : ""}`}
    >
      {isWide ? (
        button
      ) : (
        <WithTooltip label={time} side="right">
          {button}
        </WithTooltip>
      )}
      {isWide && (
        <div className="flex min-h-7 items-center gap-0.5 pt-1 pl-1">
          <span className="mr-auto text-xs text-muted tabular-nums">
            {time}
          </span>
          <div className="hidden group-focus-within:flex group-hover:flex pointer-coarse:flex">
            <ItemButton title={t("Delete")} onClick={onDelete}>
              <Trash2 />
            </ItemButton>
          </div>
          <div
            className={
              isPinned
                ? "flex"
                : "hidden group-focus-within:flex group-hover:flex pointer-coarse:flex"
            }
          >
            <ItemButton
              title={t(isPinned ? "Unpin" : "Pin: keep without a time limit")}
              isPressed={isPinned}
              onClick={onPin}
            >
              <Pin className={isPinned ? "fill-current" : ""} />
            </ItemButton>
          </div>
          {link && (
            <ItemButton title={t("Copy the link")} onClick={onCopyLink}>
              <Link />
            </ItemButton>
          )}
        </div>
      )}
      {drag &&
        createPortal(
          <div
            aria-hidden="true"
            className={`pointer-events-none fixed z-20 flex aspect-16/10 w-40 -translate-1/2 items-center justify-center overflow-hidden rounded-md border bg-canvas shadow-xl ${drag.isOverCanvas ? "border-field opacity-90" : "opacity-50"}`}
            style={{ left: drag.clientX, top: drag.clientY }}
          >
            {thumbnailUrl ? (
              <img
                src={thumbnailUrl}
                alt=""
                className="size-full object-contain"
              />
            ) : (
              <ImageIcon className="size-6 text-muted" />
            )}
          </div>,
          document.body,
        )}
    </li>
  );
}
