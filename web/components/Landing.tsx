/**
 * @see https://nextjs.org/docs/app/guides/json-ld
 * @see https://schema.org/SoftwareApplication
 */
import {
  BRAND_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
} from "@/components/ButtonLink";
import { ComingSoon } from "@/components/ComingSoon";
import { DownloadLink } from "@/components/DownloadLink";
import { DrawingLayer } from "@/components/DrawingLayer";
import { Feature } from "@/components/Feature";
import { Ornament } from "@/components/Ornament";
import { PageFrame } from "@/components/PageFrame";
import type { Content } from "@/lib/content";
import { LOCALES } from "@/lib/locales";
import { EDITOR_PATH, EXTENSION_URL, NAME, SITE_URL } from "@/lib/site";

/**
 * Renders the landing page in one language.
 *
 * - on a desktop — shows the drawing tools above the headline
 * - shows the headline and the introduction with the ornament on a tile
 * - shows the button that opens the editor in the browser
 * - on a desktop — shows the buttons that download the app and the extension for Chrome
 * - on a phone — shows the name of the future version
 * - shows the product features
 */
export function Landing({ content }: { content: Content }) {
  const { locale, description, headline, features, drawing } = content;
  const shortcuts = [
    { key: "0", target: features.keyboard.screen },
    { key: "9", target: features.keyboard.window },
    { key: "8", target: features.keyboard.area },
  ];
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: NAME,
    description,
    inLanguage: locale,
    url: new URL(LOCALES[locale].path, SITE_URL).href,
    operatingSystem: "macOS, Windows, Linux",
    applicationCategory: "MultimediaApplication",
  };

  return (
    <div className="relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <PageFrame content={content}>
        <main className="flex flex-1 flex-col justify-center gap-16 py-16">
          <div className="flex flex-col items-start gap-10 lg:flex-row lg:items-center lg:justify-between lg:gap-16">
            <div className="flex flex-col gap-10">
              <div className="hidden lg:contents phone:hidden">
                <DrawingLayer labels={drawing} />
              </div>
              <div className="relative z-1 flex flex-col items-start gap-8">
                <div className="flex flex-col gap-4">
                  <h1 className="text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl sm:leading-tight">
                    {headline}
                  </h1>
                  <p className="max-w-lg text-xl text-balance">
                    {content.lead}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={`${EDITOR_PATH}?lang=${content.locale}`}
                    className={BRAND_BUTTON_CLASS}
                  >
                    {content.openEditor}
                  </a>
                  <DownloadLink
                    label={content.download}
                    className={`${SECONDARY_BUTTON_CLASS} phone:hidden`}
                  />
                  <a
                    href={EXTENSION_URL}
                    className={`${SECONDARY_BUTTON_CLASS} phone:hidden`}
                  >
                    {content.downloadExtension}
                  </a>
                </div>
                <ComingSoon
                  label={content.iosVersion}
                  className="hidden ios:inline-flex"
                />
                <ComingSoon
                  label={content.androidVersion}
                  className="hidden android:inline-flex"
                />
              </div>
            </div>
            <div className="relative z-1 order-first size-28 shrink-0 rounded-3xl bg-brand-tile p-3 text-brand-stitch sm:size-40 sm:rounded-4xl sm:p-4 lg:order-none lg:size-72 lg:p-7">
              <svg
                viewBox="-3.5 -3.5 7 7"
                role="img"
                aria-label={content.ornament}
              >
                <Ornament isAnimated />
              </svg>
            </div>
          </div>

          <ul className="grid gap-x-12 gap-y-8 md:grid-cols-2">
            <Feature illustration="code" title={features.openSource.title}>
              {features.openSource.text}
            </Feature>
            <Feature illustration="keyboard" title={features.keyboard.title}>
              {features.keyboard.text} <kbd className="ui-key">?</kbd>
              <span className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-base">
                {shortcuts.map(({ key, target }) => (
                  <span key={key} className="flex items-center gap-1.5">
                    <kbd className="ui-key">⌃⌥⌘{key}</kbd>
                    {target}
                  </span>
                ))}
              </span>
            </Feature>
            <Feature illustration="light" title={features.lightness.title}>
              {features.lightness.text}
            </Feature>
            <Feature illustration="fast" title={features.speed.title}>
              {features.speed.text}
            </Feature>
            <Feature illustration="sharing" title={features.sharing.title}>
              {features.sharing.text}
            </Feature>
            <Feature illustration="ai" title={features.ai.title}>
              {features.ai.text}
            </Feature>
            <Feature illustration="devices" title={features.platforms.title}>
              {features.platforms.text}
            </Feature>
          </ul>
        </main>
      </PageFrame>
    </div>
  );
}
