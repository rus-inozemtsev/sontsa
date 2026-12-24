import { Docs } from "@/components/Docs";
import { be } from "@/content/be";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Docs content={be}>{children}</Docs>;
}
