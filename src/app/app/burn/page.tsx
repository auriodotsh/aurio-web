import type { Metadata } from "next";
import { BurnWallet } from "@/components/app/BurnWallet";
export const metadata: Metadata = { title: "Burn Wallet" };
export default function Page() {
  return <BurnWallet />;
}
