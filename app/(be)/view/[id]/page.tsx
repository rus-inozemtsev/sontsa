/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes
 */
import { PicturePage } from "@/components/PicturePage";
import { be } from "@/content/be";
import { getPictureMetadata } from "@/lib/picture";

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  return getPictureMetadata(be, id);
}

export default function Page({ params }: PageProps) {
  return <PicturePage content={be} params={params} />;
}
