/**
 * @see https://nextjs.org/docs/app/api-reference/directives/use-cache
 * @see https://nextjs.org/docs/app/api-reference/functions/cacheLife
 * @see https://docs.github.com/en/rest/releases/releases#get-the-latest-release
 */
import { cacheLife } from "next/cache";

/** GitHub repository of the desktop app. */
const REPOSITORY = "rus-inozemtsev/sontsa-desktop";

/** Lifetime of the cached release data, in seconds. */
const RELEASE_LIFETIME = { revalidate: 15 * 60, expire: 24 * 60 * 60 };

/** Fields of the GitHub API response that the site uses. */
type GitHubRelease = {
  tag_name: string;
  html_url: string;
  assets: { name: string; browser_download_url: string }[];
};

/** Download address of the desktop app and its version, if it is known. */
type Release = { url: string; version?: string };

/**
 * Returns the latest release of the desktop app.
 *
 * - requests the latest release from GitHub and caches the result
 * - if the release has a macOS installer — returns the address of the file
 * - if it has none — returns the address of the release page
 * - if the release is unavailable — returns the address of the releases page without a version
 */
export async function getLatestRelease(): Promise<Release> {
  "use cache";
  cacheLife(RELEASE_LIFETIME);

  const response = await fetch(
    `https://api.github.com/repos/${REPOSITORY}/releases/latest`,
  );
  if (!response.ok) {
    return { url: `https://github.com/${REPOSITORY}/releases` };
  }
  const { tag_name, html_url, assets }: GitHubRelease = await response.json();
  const installer = assets.find(({ name }) => name.endsWith(".dmg"));
  return {
    url: installer?.browser_download_url ?? html_url,
    version: tag_name,
  };
}
