/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/route-groups
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-metadata
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-viewport
 */
import type { Metadata, Viewport } from "next";
import { Analytics } from "@/components/Analytics";
import { EditorDocument } from "@/editor/EditorDocument";
import { THEME_COLORS } from "@/editor/theme";
import { PHONE_SCRIPT } from "@/lib/phone";
import { EDITOR_DESCRIPTION, EDITOR_PATH, NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: NAME,
  description: EDITOR_DESCRIPTION,
  applicationName: NAME,
  alternates: { canonical: EDITOR_PATH },
};

export const viewport: Viewport = {
  themeColor: THEME_COLORS.dark,
  viewportFit: "cover",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <EditorDocument>
      <script dangerouslySetInnerHTML={{ __html: PHONE_SCRIPT }} />
      {children}
      <Analytics />
    </EditorDocument>
  );
}
