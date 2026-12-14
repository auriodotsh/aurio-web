import type { Metadata } from "next";
import { Suspense } from "react";
import { Launch } from "@/components/app/launch/Launch";
export const metadata: Metadata = { title: "Launch a coin" };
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
