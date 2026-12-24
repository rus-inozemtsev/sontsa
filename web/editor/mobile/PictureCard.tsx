/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { ImageIcon, Link, Pin, PinOff, Trash2 } from "lucide-react";
import type { Snapshot } from "@/editor/host";
import { getActiveLink } from "@/editor/link";
import { IconButton } from "@/editor/mobile/IconButton";
import { useTranslator } from "@/editor/translator";

type PictureCardProps = {
  snapshot: Snapshot;
  isOpen: boolean;
  onOpen: () => void;
  onCopyLink: () => void;
  onPin: () => void;
  onDelete: () => void;
};

/**
 * Renders a saved picture in the list.
 *
 * - shows the thumbnail, highlights the open picture and opens it on a press
 * - shows the time and the buttons that copy the link, pin and delete the picture
 */
export function PictureCard({
  snapshot,
  isOpen,
  onOpen,
  onCopyLink,
  onPin,
  onDelete,
}: PictureCardProps) {
  const { t, formatTime } = useTranslator();
  const { createdAt, isPinned, thumbnailUrl } = snapshot;
  const time = formatTime(new Date(createdAt));
  return (
    <li className="flex min-w-0 flex-col">
      <button
        type="button"
        aria-label={`${t("Picture")}, ${time}`}
        aria-current={isOpen}
        onClick={onOpen}
        className="flex aspect-4/3 w-full items-center justify-center overflow-hidden rounded-control border bg-canvas outline-none focus-visible:ring-3 focus-visible:ring-foreground/30 aria-current:border-foreground"
      >
        {thumbnailUrl ? (
          <img
            src={thumbnailUrl}
            alt=""
            loading="lazy"
            className="size-full object-contain"
          />
        ) : (
          <ImageIcon className="size-6 text-muted" />
        )}
      </button>
      <div className="flex items-center">
        <span className="mr-auto truncate text-xs text-muted tabular-nums">
          {time}
        </span>
        {getActiveLink(snapshot) && (
          <IconButton
            label={t("Copy the link")}
            Icon={Link}
            onClick={onCopyLink}
          />
        )}
        <IconButton
          label={t(isPinned ? "Unpin" : "Pin: keep without a time limit")}
          Icon={isPinned ? PinOff : Pin}
          onClick={onPin}
        />
        <IconButton label={t("Delete")} Icon={Trash2} onClick={onDelete} />
      </div>
    </li>
  );
}
