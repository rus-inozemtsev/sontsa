/**
 * @see https://nextjs.org/docs/app/guides/json-ld
 * @see https://schema.org/SoftwareApplication
 */
import Link from "next/link";
import { LINK_CLASS } from "@/components/ButtonLink";
import { ComingSoon } from "@/components/ComingSoon";
import { DownloadButton } from "@/components/DownloadButton";
import { DrawingLayer } from "@/components/DrawingLayer";
import { Feature } from "@/components/Feature";
import { Ornament } from "@/components/Ornament";
import { PageFrame } from "@/components/PageFrame";
import type { Content } from "@/lib/content";
import { LOCALES } from "@/lib/locales";
import { NAME, SITE_URL } from "@/lib/site";
import { getPagePaths, source } from "@/lib/source";

/**
 * Renders the landing page in one language.
 *
 * - on a desktop — shows the drawing tools above the headline
 * - shows the headline and the introduction with the ornament on a tile
 * - shows the download button, or the name of the future version on a phone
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
          <div className="flex flex-col items-center gap-10 lg:flex-row lg:justify-between lg:gap-16">
            <div className="flex flex-col gap-10">
              <div className="hidden lg:contents phone:hidden">
                <DrawingLayer labels={drawing} />
              </div>
              <div className="relative z-1 flex flex-col items-center gap-8 text-center lg:items-start lg:text-left">
                <div className="flex flex-col items-center gap-4 lg:items-start">
                  <h1 className="text-4xl leading-tight font-semibold tracking-tight text-balance lg:text-5xl lg:leading-tight">
                    {headline}
                  </h1>
                  <p className="max-w-lg text-xl text-balance">
                    {content.lead}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 phone:hidden">
                  <DownloadButton label={content.download} />
                  <Link
                    href={
                      getPagePaths(source, ["chat"])[locale] ?? "/docs/chat"
                    }
                    className={`text-base ${LINK_CLASS}`}
                  >
                    {content.chatGuide}
                  </Link>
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
            <div className="relative z-1 order-first size-40 shrink-0 rounded-4xl bg-brand-tile p-4 text-brand-stitch lg:order-none lg:size-72 lg:rounded-tile lg:p-7">
              <svg
                viewBox="-3.5 -3.5 7 7"
                role="img"
                aria-label={content.ornament}
              >
                <Ornament isAnimated />
              </svg>
            </div>
          </div>

          <ul className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
            <Feature title={features.keyboard.title}>
              {features.keyboard.text}
              <span className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-base">
                {shortcuts.map(({ key, target }) => (
                  <span key={key} className="flex items-center gap-1.5">
                    <kbd className="rounded-md border border-line bg-surface px-1.5 py-0.5 font-sans text-xs font-medium">
                      ⌃⌥⌘{key}
                    </kbd>
                    {target}
                  </span>
                ))}
              </span>
            </Feature>
            <Feature title={features.ai.title}>{features.ai.text}</Feature>
            <Feature title={features.sharing.title}>
              {features.sharing.text}
            </Feature>
            <Feature title={features.platforms.title}>
              {features.platforms.text}
            </Feature>
            <Feature title={features.openSource.title}>
              {features.openSource.text}
            </Feature>
            <Feature title={features.lightness.title}>
              {features.lightness.text}
            </Feature>
          </ul>
        </main>
      </PageFrame>
    </div>
  );
}
