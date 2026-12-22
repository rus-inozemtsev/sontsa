/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/route-groups
 */
import { Document } from "@/components/Document";
import { en } from "@/content/en";
import { getMetadata } from "@/lib/metadata";

export { viewport } from "@/lib/metadata";

export const metadata = getMetadata(en);

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Document locale={en.locale}>{children}</Document>;
}
