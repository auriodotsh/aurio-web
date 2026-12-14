import type { Metadata } from "next";
import { Explore } from "@/components/app/Explore";
export const metadata: Metadata = { title: "Explore" };
export default function Page() {
  return <Explore />;
}
