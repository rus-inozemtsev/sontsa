/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/route-groups
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-metadata
 */
import { Document } from "@/components/Document";
import { be } from "@/content/be";
import { getHomeMetadata } from "@/lib/metadata";

export { viewport } from "@/lib/metadata";

export function generateMetadata() {
  return getHomeMetadata(be);
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Document content={be}>{children}</Document>;
}
