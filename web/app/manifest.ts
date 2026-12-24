/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/metadata/manifest
 * @see https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest
 */
import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { THEME_COLORS } from "@/editor/theme";
import icon192 from "@/images/icon-192.png";
import icon512 from "@/images/icon-512.png";
import maskable192 from "@/images/icon-maskable-192.png";
import maskable512 from "@/images/icon-maskable-512.png";
import screenNarrow from "@/images/screen-narrow.png";
import screenWide from "@/images/screen-wide.png";
import { PHONE_PATTERN } from "@/lib/phone";
import { EDITOR_DESCRIPTION, EDITOR_PATH, MOBILE_PATH, NAME } from "@/lib/site";

/** Describes an image with its size. */
function describeImage(image: { src: string; width: number; height: number }) {
  return {
    src: image.src,
    sizes: `${image.width}x${image.height}`,
    type: "image/png",
  };
}

/**
 * Describes the installed app: its name, colors, icons and screenshots.
 *
 * - on a phone — the app opens the interface for phones
 * - otherwise — the app opens the editor for a computer
 */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const userAgent = (await headers()).get("user-agent") ?? "";
  const path = new RegExp(PHONE_PATTERN).test(userAgent)
    ? MOBILE_PATH
    : EDITOR_PATH;
  return {
    id: EDITOR_PATH,
    start_url: path,
    scope: "/",
    name: NAME,
    short_name: NAME,
    description: EDITOR_DESCRIPTION,
    lang: "en",
    display: "standalone",
    background_color: THEME_COLORS.dark,
    theme_color: THEME_COLORS.dark,
    icons: [
      ...[icon192, icon512].map(describeImage),
      ...[maskable192, maskable512].map((image) => ({
        ...describeImage(image),
        purpose: "maskable" as const,
      })),
    ],
    screenshots: [
      { ...describeImage(screenWide), form_factor: "wide" },
      { ...describeImage(screenNarrow), form_factor: "narrow" },
    ],
  };
}
