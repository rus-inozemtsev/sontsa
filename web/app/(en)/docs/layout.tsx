import { Docs } from "@/components/Docs";
import { en } from "@/content/en";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Docs locale={en.locale}>{children}</Docs>;
}
