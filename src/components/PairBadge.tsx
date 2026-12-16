import type { PairKind } from "@/lib/pairs";

/** the letter on a badge: the first letter of a stock, "$" for a stablecoin, "B" for BNB */
const markOf = (ticker: string, kind: PairKind) =>
  kind === "stable" ? "$" : kind === "bnb" ? "B" : ticker[0];

/** A round monogram badge for an asset, in AURIO's colors. No company logos. */
export function PairBadge({ ticker, kind, size = 40 }: { ticker: string; kind: PairKind; size?: number }) {
  return (
    <span
      className="pbadge"
      data-kind={kind}
      style={{ "--s": `${size}px` } as React.CSSProperties}
      aria-hidden
    >
      <span>{markOf(ticker, kind)}</span>
    </span>
  );
}
