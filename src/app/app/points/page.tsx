import type { Metadata } from "next";
import { Points } from "@/components/app/Points";
export const metadata: Metadata = { title: "Points" };
export default function Page() {
  return <Points />;
}
