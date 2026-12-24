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

/** Corners of the selection frame around the ornament. */
const FRAME_CORNERS = [
  [-4, -4],
  [4, -4],
  [-4, 4],
  [4, 4],
];

/**
 * Renders the landing page in one language.
 *
 * - on a desktop — shows the drawing tools above the headline
 * - shows the headline and the introduction with the ornament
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
        <main className="flex flex-1 flex-col justify-center gap-10 py-4 lg:gap-16 lg:py-8">
          <div className="grid items-center gap-8 lg:grid-cols-3 lg:gap-5">
            <div className="flex flex-col gap-10 lg:col-span-2">
              <div className="hidden lg:contents phone:hidden">
                <DrawingLayer labels={drawing} />
              </div>
              <div className="relative z-1 flex flex-col items-center gap-5 text-center lg:items-start lg:gap-6 lg:text-left">
                <h1 className="text-4xl leading-tight font-semibold tracking-tight text-balance lg:text-5xl lg:leading-tight">
                  {headline}
                </h1>
                <p className="max-w-lg text-xl text-balance">{content.lead}</p>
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
            <svg
              viewBox="-4.4 -4.4 8.8 10.4"
              role="img"
              aria-label={content.ornament}
              className="relative z-1 order-first h-56 justify-self-center lg:order-none lg:h-72"
            >
              <Ornament isAnimated />
              <g
                className="animate-note stroke-foreground"
                fill="none"
                strokeWidth={0.05}
              >
                <rect x={-4} y={-4} width={8} height={8} />
                {FRAME_CORNERS.map(([x, y]) => (
                  <circle
                    key={`${x} ${y}`}
                    cx={x}
                    cy={y}
                    r={0.17}
                    className="fill-background"
                  />
                ))}
                <path
                  d="M-.5 5.35C.9 5.5 2.5 4.6 2.75 2.95M2.25 3.4 2.77 2.9 3.12 3.52"
                  strokeWidth={0.11}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
              <text
                x={-0.85}
                y={5.6}
                textAnchor="end"
                fontSize={1.05}
                className="animate-note fill-foreground font-semibold tracking-tight"
              >
                Сонца
              </text>
            </svg>
          </div>

          <ul className="relative isolate grid sm:grid-cols-2">
            <Feature
              title={features.keyboard.title}
              glow="bg-linear-to-r from-green-700/30 to-lime-700/30"
            >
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
            <Feature
              title={features.ai.title}
              glow="bg-linear-to-r from-lime-700/25 to-yellow-500/25"
            >
              {features.ai.text}
            </Feature>
            <Feature
              title={features.sharing.title}
              glow="bg-linear-to-br from-lime-700/25 to-yellow-500/20"
            >
              {features.sharing.text}
            </Feature>
            <Feature
              title={features.platforms.title}
              glow="bg-linear-to-br from-yellow-500/25 to-yellow-600/30"
            >
              {features.platforms.text}
            </Feature>
            <Feature
              title={features.openSource.title}
              glow="bg-linear-to-r from-yellow-500/20 to-sky-600/15"
            >
              {features.openSource.text}
            </Feature>
            <Feature
              title={features.lightness.title}
              glow="bg-linear-to-br from-sky-700/15 to-sky-600/30"
            >
              {features.lightness.text}
            </Feature>
          </ul>
        </main>
      </PageFrame>
    </div>
  );
}
