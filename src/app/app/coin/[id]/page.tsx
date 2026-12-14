import type { Metadata } from "next";
import { CoinPage } from "@/components/app/coin/CoinPage";

export const metadata: Metadata = { title: "Coin not found", robots: { index: false } };
export default function Page() {
  return <CoinPage />;
}
