import { useStore } from "@/editor/store";
import { Button } from "@/editor/components/ui/button";
import { NoticeBar } from "@/editor/NoticeBar";
import { noticeStore } from "@/editor/web/notice";
import { useTranslator } from "@/editor/translator";

/** Renders the message about the last error until the user closes it. */
export function ErrorNotice() {
  const { t } = useTranslator();
  const notice = useStore(noticeStore);
  return (
    <div role="alert">
      {notice && (
        <NoticeBar>
          <div className="min-w-0">
            {notice.title && <p className="font-semibold">{notice.title}</p>}
            <p className="break-words text-muted">{notice.text}</p>
          </div>
          <Button variant="quiet" onClick={() => noticeStore.set(null)}>
            {t("Close")}
          </Button>
        </NoticeBar>
      )}
    </div>
  );
}
