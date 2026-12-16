import { Portfolio } from "@/components/app/Portfolio";
import { pageMeta } from "@/lib/meta";
export const metadata = pageMeta(
  "/app/portfolio",
  "Portfolio",
  "The AURIO coins you hold and the coins you launched.",
);
export default function Page() {
  return <Portfolio />;
}
