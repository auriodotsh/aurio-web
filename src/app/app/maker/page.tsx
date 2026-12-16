import { Makers } from "@/components/app/Makers";
import { pageMeta } from "@/lib/meta";
export const metadata = pageMeta(
  "/app/maker",
  "Maker",
  "Maker is a team-run market maker, one per coin. AURIO's contracts set how much it trades and at what price, and nobody can withdraw its money.",
);
export default function Page() {
  return <Makers />;
}
