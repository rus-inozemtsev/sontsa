/**
 * @see https://react.dev/reference/react/useEffect
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { type Ref, useEffect, useState } from "react";
import { Share2 } from "lucide-react";
import { ActionButton } from "@/editor/ActionButton";
import { getHost, type ShareApp } from "@/editor/host";
import { SHARE_KEYS } from "@/editor/shortcuts";
import { useTranslator } from "@/editor/translator";

type ShareButtonProps = {
  ref: Ref<HTMLButtonElement>;
  disabled: boolean;
  isCompact?: boolean;
  onShare: (app?: ShareApp) => Promise<void>;
};

/**
 * Renders the button that shares the picture.
 *
 * - finds the available apps that can receive the picture
 * - on press — copies the link to the picture
 * - if there are apps — shows a menu that copies the link or passes the picture to an app
 */
export function ShareButton({
  ref,
  disabled,
  isCompact,
  onShare,
}: ShareButtonProps) {
  const { t } = useTranslator();
  const [apps, setApps] = useState<ShareApp[]>([]);

  useEffect(() => {
    getHost()
      .getShareApps()
      .then(setApps, (error) =>
        console.error("Failed to find the apps:", error),
      );
  }, []);

  const copyLink = {
    doneCaption: "Link copied" as const,
    run: () => onShare(),
  };
  const appItems = apps.map((app) => ({
    name: app.name,
    doneCaption: app.doneCaption,
    run: () => onShare(app),
  }));
  return (
    <ActionButton
      ref={ref}
      isCompact={isCompact}
      caption={t("Share")}
      label={t("Upload the picture and copy the link")}
      keys={SHARE_KEYS}
      Icon={Share2}
      disabled={disabled}
      action={copyLink}
      menu={
        appItems.length > 0
          ? [
              {
                name: t("Copy link"),
                keys: getHost().hasOuterToolbar ? SHARE_KEYS : undefined,
                ...copyLink,
              },
              ...appItems,
            ]
          : []
      }
    />
  );
}
