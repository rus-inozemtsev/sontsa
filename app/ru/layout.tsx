/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/route-groups
 */
import { Document } from "@/components/Document";
import { ru } from "@/content/ru";
import { getMetadata } from "@/lib/metadata";

export { viewport } from "@/lib/metadata";

export const metadata = getMetadata(ru);

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Document locale={ru.locale}>{children}</Document>;
}
