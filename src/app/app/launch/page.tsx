import { Suspense } from "react";
import { Launch } from "@/components/app/launch/Launch";
import { pageMeta } from "@/lib/meta";
export const metadata = pageMeta(
  "/app/launch",
  "Launch a coin",
  "Set up a coin on AURIO: fair start rules, a fee split with a 30% creator cap, Floor, Maker, Exit Toll and a creator lock. Launches aren't open yet.",
);
export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="loading" aria-hidden="true">
          <i />
          <i />
        </div>
      }
    >
      <Launch />
    </Suspense>
  );
}
