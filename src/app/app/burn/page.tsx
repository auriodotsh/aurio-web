import { BurnWallet } from "@/components/app/BurnWallet";
import { pageMeta } from "@/lib/meta";
export const metadata = pageMeta(
  "/app/burn",
  "Burn Wallet",
  "A public contract that buys back and burns AURIO coins. Each week's pot goes to the ten coins that paid the most into it.",
);
export default function Page() {
  return <BurnWallet />;
}
