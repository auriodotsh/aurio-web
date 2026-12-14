import type { Metadata } from "next";
import { Suspense } from "react";
import { CoinPage } from "@/components/app/coin/CoinPage";

type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: decodeURIComponent((await params).id).replace(/^mine-/, "") };
}
async function Inner({ params }: Props) {
  const id = decodeURIComponent((await params).id);
  return <CoinPage key={id} id={id} />;
}
export default function Page(props: Props) {
  return (
    <Suspense fallback={null}>
      <Inner {...props} />
    </Suspense>
  );
}
