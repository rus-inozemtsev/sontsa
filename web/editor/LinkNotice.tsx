/**
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toLocaleDateString
 */
import { Button } from "@/editor/components/ui/button";
import { getHost } from "@/editor/host";
import { linkExpirationStore } from "@/editor/link";
import { NoticeBar } from "@/editor/NoticeBar";
import { useStore } from "@/editor/store";

/** Renders the message about the time limit of the last shared link until the user closes it. */
export function LinkNotice() {
  const expiresAt = useStore(linkExpirationStore);
  const hint = getHost().permanentLinkHint;
  const date =
    expiresAt &&
    new Date(expiresAt).toLocaleDateString("en", { dateStyle: "long" });
  return (
    <div role="status">
      {date && (
        <NoticeBar>
          <div className="min-w-0">
            <p className="font-semibold">The link works until {date}</p>
            {hint && <p className="text-muted">{hint}</p>}
          </div>
          <Button variant="quiet" onClick={() => linkExpirationStore.set(null)}>
            Close
          </Button>
        </NoticeBar>
      )}
    </div>
  );
}
