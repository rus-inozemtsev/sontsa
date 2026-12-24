/**
 * @see https://nextjs.org/docs/app/getting-started/server-and-client-components
 */
import { ButtonLink } from "@/components/ButtonLink";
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
    <ButtonLink href={url}>
      {label}
      {version && (
        <span className="text-sm font-normal text-background/70">
          {version}
        </span>
      )}
    </ButtonLink>
  );
}
