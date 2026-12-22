/**
 * @see https://nextjs.org/docs/app/getting-started/server-and-client-components
 */
import { getLatestRelease } from "@/lib/release";

/**
 * Renders a link that downloads the desktop app.
 *
 * - gets the latest release
 * - shows the label and the version, if it is known
 */
export async function DownloadButton({ label }: { label: string }) {
  const { url, version } = await getLatestRelease();
  return (
    <a
      href={url}
      className="inline-flex items-baseline gap-2 rounded-lg bg-neutral-950 px-4 py-2 font-heading font-semibold text-orange-50 outline-none hover:bg-neutral-800 focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 focus-visible:ring-offset-orange-50"
    >
      {label}
      {version && (
        <span className="text-sm font-normal text-orange-50/70">{version}</span>
      )}
    </a>
  );
}
