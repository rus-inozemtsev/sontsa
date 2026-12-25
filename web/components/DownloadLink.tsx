/**
 * @see https://nextjs.org/docs/app/getting-started/server-and-client-components
 */
import { getLatestRelease } from "@/lib/release";

/**
 * Renders a link that downloads the desktop app.
 *
 * - gets the latest release
 * - shows the link to its file
 */
export async function DownloadLink({
  label,
  className,
}: {
  label: string;
  className: string;
}) {
  const { url } = await getLatestRelease();
  return (
    <a href={url} className={className}>
      {label}
    </a>
  );
}
