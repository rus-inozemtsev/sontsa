/**
 * @see https://tailwindcss.com/docs/responsive-design#container-queries
 */
import { DOWNLOAD_URL } from "@/editor/web/links";

/** Renders the link to the Mac app. It is hidden in a narrow window, where the menu has the same link. */
export function DownloadLink() {
  return (
    <a
      href={DOWNLOAD_URL}
      target="_blank"
      rel="noreferrer"
      className="mr-3 border-b border-foreground/25 whitespace-nowrap outline-none hover:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 @max-xl:hidden"
    >
      Download for Mac
    </a>
  );
}
