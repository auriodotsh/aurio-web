import { Explore } from "@/components/app/Explore";
import { pageMeta } from "@/lib/meta";
export const metadata = pageMeta(
  "/app",
  "Explore",
  "Every AURIO coin: new launches, coins on the curve and coins that graduated to PancakeSwap.",
);
export default function Page() {
  return <Explore />;
}
