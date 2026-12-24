/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/metadata/manifest
 * @see https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest
 */
import type { MetadataRoute } from "next";
import { THEME_COLORS } from "@/editor/theme";
import icon192 from "@/images/icon-192.png";
import icon512 from "@/images/icon-512.png";
import maskable192 from "@/images/icon-maskable-192.png";
import maskable512 from "@/images/icon-maskable-512.png";
import screenNarrow from "@/images/screen-narrow.png";
import screenWide from "@/images/screen-wide.png";
import { EDITOR_DESCRIPTION, EDITOR_PATH, NAME } from "@/lib/site";

/** Describes an image with its size. */
function describeImage(image: { src: string; width: number; height: number }) {
  return {
    src: image.src,
    sizes: `${image.width}x${image.height}`,
    type: "image/png",
  };
}

/** Describes the installed app: its name, colors, icons and screenshots. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: EDITOR_PATH,
    start_url: EDITOR_PATH,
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
