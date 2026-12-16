import { PublicFrame } from "@/components/PublicFrame";
import { Risk } from "@/components/Risk";
import { RISK_META } from "@/lib/meta";

export const metadata = RISK_META;
export default function Page() {
  return (
    <PublicFrame>
      <Risk />
    </PublicFrame>
  );
}
