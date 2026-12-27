import type { ColorName } from "@/lib/colors";
import type { Locale } from "@/lib/locales";
import type { Tool } from "@/lib/shapes";

type Feature = { title: string; text: string };

/** Texts of the drawing tools. */
export type DrawingLabels = {
  toolbar: string;
  tools: Record<Tool, string>;
  color: string;
  colors: Record<ColorName, string>;
  save: string;
  layer: string;
};

/** Texts of the page with a shared picture. */
type PictureTexts = {
  title: string;
  download: string;
  missing: string;
  missingHint: string;
};

/** Texts of the message about cookies. */
type CookieTexts = {
  title: string;
  text: string;
  more: string;
  close: string;
};

/** Texts of the page in one language. */
export type Content = {
  locale: Locale;
  description: string;
  tagline: string;
  footerTitle: string;
  stage: string;
  docs: string;
  headline: string;
  lead: string;
  download: string;
  openEditor: string;
  openEditorShort: string;
  downloadExtension: string;
  iosVersion: string;
  androidVersion: string;
  ornament: string;
  languages: string;
  features: {
    ai: Feature;
    platforms: Feature;
    keyboard: Feature & { screen: string; area: string };
    sharing: Feature;
    lightness: Feature;
    speed: Feature;
    openSource: Feature;
  };
  drawing: DrawingLabels;
  picture: PictureTexts;
  notFound: { title: string; home: string };
  cookies: CookieTexts;
};
