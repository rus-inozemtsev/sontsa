/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/route-groups
 */
import { Document } from "@/components/Document";
import { be } from "@/content/be";
import { getMetadata } from "@/lib/metadata";

export { viewport } from "@/lib/metadata";

export const metadata = getMetadata(be);

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Document locale={be.locale}>{children}</Document>;
}
