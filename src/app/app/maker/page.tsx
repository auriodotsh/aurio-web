import type { Metadata } from "next";
import { Makers } from "@/components/app/Makers";
export const metadata: Metadata = { title: "Maker" };
export default function Page() {
  return <Makers />;
}
