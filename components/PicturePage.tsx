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
      <DownloadPictureLink url={url} label={texts.download} />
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
      <main className="flex flex-1 flex-col items-center justify-center gap-5">
        <Suspense>
          {params.then(({ id }) => (
            <Picture id={id} texts={picture} />
          ))}
        </Suspense>
      </main>
    </PageFrame>
  );
}
