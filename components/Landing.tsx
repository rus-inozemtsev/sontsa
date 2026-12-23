/**
 * @see https://nextjs.org/docs/app/guides/json-ld
 * @see https://schema.org/SoftwareApplication
 */
import Link from "next/link";
import { ComingSoon } from "@/components/ComingSoon";
import { DownloadButton } from "@/components/DownloadButton";
import { DrawingLayer } from "@/components/DrawingLayer";
import { Feature } from "@/components/Feature";
import { Footer } from "@/components/Footer";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Logo } from "@/components/Logo";
import { Ornament } from "@/components/Ornament";
import { StudioLink } from "@/components/StudioLink";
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
 * - shows the link to the studio, the logo and the language switcher
 * - on a desktop — shows the drawing tools above the headline
 * - shows the headline with the ornament
 * - shows the download button, or the name of the future version on a phone
 * - shows the product features and the footer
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
    <div className="relative flex min-h-svh flex-col px-6 py-5 sm:px-10 sm:py-6 lg:px-16 lg:py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <header className="flex flex-wrap items-center justify-between gap-y-2">
        <div className="flex items-center gap-4 sm:gap-6">
          <StudioLink locale={locale} />
          <Logo />
        </div>
        <LanguageSwitcher current={locale} label={content.languages} />
      </header>

      <main className="flex w-full max-w-6xl flex-1 self-center flex-col justify-center gap-8 py-8 lg:justify-evenly lg:gap-12 lg:pt-8 lg:pb-2">
        <div className="grid items-center gap-8 lg:grid-cols-3 lg:gap-5">
          <div className="flex flex-col gap-10 lg:col-span-2">
            <div className="hidden lg:contents phone:hidden">
              <DrawingLayer labels={drawing} />
            </div>
            <div className="relative z-1 flex flex-col items-center gap-5 text-center lg:items-start lg:gap-8 lg:text-left">
              <h1 className="font-heading text-3xl leading-none font-semibold tracking-tight text-balance sm:text-4xl sm:leading-none lg:text-5xl lg:leading-none xl:text-6xl xl:leading-none">
                {headline}
              </h1>
              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 phone:hidden">
                <DownloadButton label={content.download} />
                <Link
                  href={getPagePaths(source)[locale] ?? "/docs"}
                  className="border-b border-neutral-950/25 hover:border-neutral-950"
                >
                  {content.firstLaunch}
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
            className="relative z-1 order-first h-56 justify-self-center lg:order-none lg:h-72 xl:h-80"
          >
            <Ornament isAnimated />
            <g
              className="animate-note stroke-neutral-950"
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
                  className="fill-orange-50"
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
              className="animate-note fill-neutral-950 font-heading font-semibold tracking-tight"
            >
              сонца
            </text>
          </svg>
        </div>

        <ul className="relative isolate grid sm:grid-cols-2 lg:grid-cols-4">
          <Feature
            title={features.ai.title}
            className="lg:col-span-2"
            glow="bg-linear-to-r from-green-700/30 to-lime-700/30"
          >
            {features.ai.text}
          </Feature>
          <Feature
            title={features.platforms.title}
            className="lg:row-span-2"
            glow="bg-linear-to-b from-yellow-500/25 to-yellow-600/35"
          >
            {features.platforms.text}
          </Feature>
          <Feature
            title={features.keyboard.title}
            className="sm:col-span-2 lg:col-span-1 lg:row-span-2"
            glow="bg-linear-to-br from-sky-700/15 to-sky-600/30"
          >
            <kbd className="font-heading">⌃ ⌥ ⌘</kbd> {features.keyboard.text}
            <span className="mt-3 flex flex-wrap gap-x-5 gap-y-2 lg:flex-col">
              {shortcuts.map(({ key, target }) => (
                <span key={key} className="flex items-center gap-1.5">
                  <kbd className="grid size-7 place-items-center rounded-md bg-orange-50/70 font-heading text-sm font-semibold">
                    {key}
                  </kbd>
                  {target}
                </span>
              ))}
            </span>
          </Feature>
          <Feature
            title={features.sharing.title}
            glow="bg-linear-to-br from-lime-700/25 to-lime-600/15"
          >
            {features.sharing.text}
          </Feature>
          <Feature
            title={features.lightness.title}
            glow="bg-linear-to-r from-lime-600/15 to-yellow-500/20"
          >
            {features.lightness.text}
          </Feature>
        </ul>
      </main>

      <Footer content={content} />
    </div>
  );
}
