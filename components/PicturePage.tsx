/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes#with-cache-components
 * @see https://react.dev/reference/react/Suspense
 */
import Link from "next/link";
import { Suspense } from "react";
import { ButtonLink } from "@/components/ButtonLink";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Logo } from "@/components/Logo";
import type { Content } from "@/lib/content";
import { LOCALES } from "@/lib/locales";
import { getPicturePaths, getPictureUrl, hasPicture } from "@/lib/picture";

type PictureProps = { id: string; texts: Content["picture"] };

/**
 * Renders a shared picture.
 *
 * - if there is no such picture — shows a message
 * - shows the picture and the download button
 */
async function Picture({ id, texts }: PictureProps) {
  if (!(await hasPicture(id))) {
    return <p>{texts.missing}</p>;
  }
  const url = getPictureUrl(id);
  return (
    <>
      <img
        src={url}
        alt={texts.title}
        className="max-w-full border border-orange-200"
      />
      <ButtonLink href={`${url}?download=true`}>{texts.download}</ButtonLink>
    </>
  );
}

type PicturePageProps = { content: Content; params: Promise<{ id: string }> };

/**
 * Renders the page with a shared picture in one language.
 *
 * - shows the header with the logo and the language switcher
 * - shows the picture
 * - shows the footer with a link to the main page
 */
export function PicturePage({ content, params }: PicturePageProps) {
  const { locale, title, languages, picture } = content;
  const home = LOCALES[locale].path;
  return (
    <div className="flex min-h-svh flex-col gap-6 px-6 py-5 sm:px-10 sm:py-6 lg:px-16 lg:py-8">
      <header className="flex flex-wrap items-center justify-between gap-y-2">
        <Link href={home}>
          <Logo />
        </Link>
        <Suspense
          fallback={<LanguageSwitcher current={locale} label={languages} />}
        >
          {params.then(({ id }) => (
            <LanguageSwitcher
              current={locale}
              label={languages}
              paths={getPicturePaths(id)}
            />
          ))}
        </Suspense>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center gap-5">
        <Suspense>
          {params.then(({ id }) => (
            <Picture id={id} texts={picture} />
          ))}
        </Suspense>
      </main>
      <footer className="text-center">
        <Link
          href={home}
          className="border-b border-neutral-950/25 hover:border-neutral-950"
        >
          {title}
        </Link>
      </footer>
    </div>
  );
}
