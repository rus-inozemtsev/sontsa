import { Docs } from "@/components/Docs";
import { ru } from "@/content/ru";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Docs locale={ru.locale}>{children}</Docs>;
}
