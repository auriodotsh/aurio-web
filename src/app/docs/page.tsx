import { Docs } from "@/components/app/Docs";
import { PublicFrame } from "@/components/PublicFrame";
import { DOCS_META } from "@/lib/meta";

export const metadata = DOCS_META;
export default function Page() {
  return (
    <PublicFrame>
      <Docs />
    </PublicFrame>
  );
}
