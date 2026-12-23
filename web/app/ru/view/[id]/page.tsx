/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes
 */
import { PicturePage } from "@/components/PicturePage";
import { ru } from "@/content/ru";
import { getPictureMetadata } from "@/lib/picture";

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  return getPictureMetadata(ru, id);
}

export default function Page({ params }: PageProps) {
  return <PicturePage content={ru} params={params} />;
}
