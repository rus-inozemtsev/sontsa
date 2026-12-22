/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes
 */
import { PicturePage } from "@/components/PicturePage";
import { en } from "@/content/en";
import { getPictureMetadata } from "@/lib/picture";

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  return getPictureMetadata(en, id);
}

export default function Page({ params }: PageProps) {
  return <PicturePage content={en} params={params} />;
}
