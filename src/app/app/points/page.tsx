import { Points } from "@/components/app/Points";
import { pageMeta } from "@/lib/meta";
export const metadata = pageMeta(
  "/app/points",
  "Points",
  "AURIO Points: AURIO's own, discretionary program. How traders, callers and creators earn them. Paid in $AURIO, which doesn't exist yet.",
);
export default function Page() {
  return <Points />;
}
