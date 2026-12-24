/**
 * @see https://nextjs.org/docs/app/getting-started/server-and-client-components
 */
import { ButtonLink } from "@/components/ButtonLink";
import { getLatestRelease } from "@/lib/release";

type DownloadButtonProps = { label: string; isSecondary?: boolean };

/**
 * Renders a link that downloads the desktop app.
 *
 * - gets the latest release
 * - shows the label
 * - on the main button — shows the version, if it is known
 */
export async function DownloadButton({
  label,
  isSecondary,
}: DownloadButtonProps) {
  const { url, version } = await getLatestRelease();
  return (
    <ButtonLink href={url} isSecondary={isSecondary}>
      {label}
      {version && !isSecondary && (
        <span className="text-sm font-normal text-orange-50/70">{version}</span>
      )}
    </ButtonLink>
  );
}
