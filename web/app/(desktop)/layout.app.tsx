/**
 * @see https://nextjs.org/docs/app/guides/static-exports
 */
import type { Metadata } from "next";
import { EditorDocument } from "@/editor/EditorDocument";

export const metadata: Metadata = { title: "Sontsa" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <EditorDocument>{children}</EditorDocument>;
}
