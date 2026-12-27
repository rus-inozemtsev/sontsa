/**
 * @see https://tailwindcss.com/docs/responsive-design#container-queries
 */
import { DOWNLOAD_URL } from "@/editor/web/links";
import { useTranslator } from "@/editor/translator";

/** Renders the link to the Mac app. It is hidden on a touch screen and in a narrow window, where the menu has the same link. */
export function DownloadLink() {
  const { t } = useTranslator();
  return (
    <a
      href={DOWNLOAD_URL}
      target="_blank"
      rel="noreferrer"
      className="-mb-px mr-3 border-b border-foreground/25 whitespace-nowrap outline-none hover:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 max-xl:@max-5xl/editor:hidden pointer-coarse:hidden"
    >
      {t("Download for Mac")}
    </a>
  );
}
