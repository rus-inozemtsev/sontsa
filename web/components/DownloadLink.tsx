/**
 * @see https://nextjs.org/docs/app/getting-started/server-and-client-components
 */
import { LINK_CLASS } from "@/components/ButtonLink";
import { getLatestRelease } from "@/lib/release";

/**
 * Renders an underlined link that downloads the desktop app.
 *
 * - gets the latest release
 * - stays hidden on a phone
 */
export async function DownloadLink({ label }: { label: string }) {
  const { url } = await getLatestRelease();
  return (
    <a href={url} className={`phone:hidden ${LINK_CLASS}`}>
      {label}
    </a>
  );
}
