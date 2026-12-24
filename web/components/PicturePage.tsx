/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes#with-cache-components
 * @see https://react.dev/reference/react/Suspense
 */
import { Suspense } from "react";
import { DownloadPictureLink } from "@/components/DownloadPictureLink";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { PageFrame } from "@/components/PageFrame";
import type { Content } from "@/lib/content";
import { getPicturePaths, getPictureUrl, hasPicture } from "@/lib/picture";

type PictureProps = { id: string; texts: Content["picture"] };

/**
 * Renders a shared picture.
 *
 * - if there is no such picture — shows a message
 * - shows the title and the download button above the picture
 * - shows the picture with a link to its full size
 */
async function Picture({ id, texts }: PictureProps) {
  if (!(await hasPicture(id))) {
    return (
      <div className="m-auto flex flex-col items-center gap-3 text-center">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          {texts.missing}
        </h1>
        <p className="text-lg text-neutral-600">{texts.missingHint}</p>
      </div>
    );
  }
  const url = getPictureUrl(id);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          {texts.title}
        </h1>
        <DownloadPictureLink url={url} label={texts.download} />
      </div>
      <div className="flex flex-1 items-center justify-center rounded-lg bg-orange-100 p-3 sm:p-6 lg:p-8">
        <a
          href={url}
          className="outline-none focus-visible:ring-2 focus-visible:ring-neutral-950"
        >
          <img src={url} alt={texts.title} className="max-w-full shadow-lg" />
        </a>
      </div>
    </>
  );
}

type PicturePageProps = { content: Content; params: Promise<{ id: string }> };

/**
 * Renders the page with a shared picture in one language.
 *
 * - shows the frame with the language switcher
 * - shows the picture
 */
export function PicturePage({ content, params }: PicturePageProps) {
  const { locale, languages, picture } = content;
  return (
    <PageFrame
      content={content}
      languages={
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
      }
    >
      <main className="flex flex-1 flex-col gap-5">
        <Suspense>
          {params.then(({ id }) => (
            <Picture id={id} texts={picture} />
          ))}
        </Suspense>
      </main>
    </PageFrame>
  );
}
