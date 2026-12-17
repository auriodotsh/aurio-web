import type { Metadata } from "next";
import { Waitlist } from "@/components/waitlist/Waitlist";
export const metadata: Metadata = { alternates: { canonical: "/" } };
export default function Page() {
  return <Waitlist />;
}
