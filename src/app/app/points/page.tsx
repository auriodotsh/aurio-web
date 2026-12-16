import { Points } from "@/components/app/Points";
import { pageMeta } from "@/lib/meta";
export const metadata = pageMeta(
  "/app/points",
  "Points",
  "AURIO Points: AURIO's own, discretionary program. How traders, callers and creators earn points that convert to $AURIO.",
);
export default function Page() {
  return <Points />;
}
