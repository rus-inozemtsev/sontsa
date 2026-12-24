import { Button } from "@/editor/components/ui/button";
import { getHost } from "@/editor/host";
import { linkExpirationStore } from "@/editor/link";
import { NoticeBar } from "@/editor/NoticeBar";
import { useStore } from "@/editor/store";
import { useTranslator } from "@/editor/translator";

/** Renders the message about the time limit of the last shared link until the user closes it. */
export function LinkNotice() {
  const { t, formatDay } = useTranslator();
  const expiresAt = useStore(linkExpirationStore);
  const hint = getHost().permanentLinkHint;
  const date = expiresAt && formatDay(new Date(expiresAt), true);
  return (
    <div role="status">
      {date && (
        <NoticeBar>
          <div className="min-w-0">
            <p className="font-semibold">
              {t("The link works until {date}", { date })}
            </p>
            {hint && <p className="text-muted">{hint}</p>}
          </div>
          <Button variant="quiet" onClick={() => linkExpirationStore.set(null)}>
            {t("Close")}
          </Button>
        </NoticeBar>
      )}
    </div>
  );
}
