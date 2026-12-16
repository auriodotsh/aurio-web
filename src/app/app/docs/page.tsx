import { Docs } from "@/components/app/Docs";
import { DOCS_META } from "@/lib/meta";
// the same docs as aurio.sh/docs, inside the app; search engines are pointed at /docs
export const metadata = DOCS_META;
export default function Page() {
  return <Docs />;
}
