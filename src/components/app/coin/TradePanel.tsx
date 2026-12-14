"use client";
import { useState } from "react";
import { Btn } from "@/components/ui";
import { GRADUATE_BNB, SUPPLY, afterSell, bnb, tokensFor } from "@/lib/curve";
import { useLang } from "@/lib/i18n";
import { FIRST_MAX, PLATFORM_FEES, buyTax, sellTax } from "@/lib/launch";
import type { Coin } from "@/lib/store";
import { useWallet } from "@/lib/wallet";

const compact = (n: number) =>
  n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}K` : n.toFixed(0);

/** percent taken from a trade. The Exit Toll only starts after graduation. */
function tradeFee(coin: Coin, side: "buy" | "sell") {
  if (!coin.setup || coin.stage !== "graduated") return coin.fee + PLATFORM_FEES;
  return side === "buy" ? buyTax(coin.setup) : sellTax(coin.setup);
}

export function TradePanel({ coin }: { coin: Coin }) {
  const { t } = useLang();
  const wallet = useWallet();
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [amount, setAmount] = useState("0.1");
  const [note, setNote] = useState("");
  const pick = (next: "buy" | "sell", start: string) => {
    setSide(next);
    setAmount(start);
  };

  const raised = coin.sim.y;
  const onCurve = coin.stage !== "graduated";
  const fee = tradeFee(coin, side) / 100;
  const n = Math.max(0, +amount || 0);
  const received =
    side === "buy"
      ? tokensFor(raised, Math.min(15.8 - Math.min(raised, 15), n * (1 - fee))) / coin.scale
      : (raised - afterSell(raised, n * 1e6)) * (1 - fee) * coin.scale;
  const share = side === "buy" ? (received / SUPPLY) * 100 : 0;
  const overLimit = onCurve && share > FIRST_MAX;
  const graduates = side === "buy" && onCurve && raised + n >= GRADUATE_BNB;

  return (
    <form
      className="trade"
      data-side={side}
      onSubmit={(e) => {
        e.preventDefault();
        if (!wallet.address) wallet.setOpen(true);
        else
          setNote(
            t(
              "Trading opens when AURIO goes live. No transaction was sent.",
              "AURIO 上线后开放交易，本次未发送任何交易。",
            ),
          );
      }}
    >
      <div className="trade-tabs" role="group" aria-label={t("Side", "方向")}>
        <button type="button" aria-pressed={side === "buy"} onClick={() => pick("buy", "0.1")}>
          {t("Buy", "买入")}
        </button>
        <button type="button" aria-pressed={side === "sell"} onClick={() => pick("sell", "5")}>
          {t("Sell", "卖出")}
        </button>
      </div>
      <label className="trade-in">
        <input
          className="num"
          inputMode="decimal"
          value={amount}
          aria-label={t("Amount", "数量")}
          onChange={(e) => {
            if (/^\d*\.?\d*$/.test(e.target.value)) setAmount(e.target.value);
          }}
        />
        <span>{side === "buy" ? "BNB" : `M ${coin.ticker}`}</span>
      </label>
      <div className="quick">
        {(side === "buy" ? ["0.05", "0.1", "0.25", "0.5"] : ["1", "5", "10", "20"]).map((q) => (
          <button
            key={q}
            type="button"
            aria-pressed={amount === q}
            onClick={() => setAmount(q)}
            className="num"
          >
            {q}
          </button>
        ))}
      </div>
      <dl>
        <div>
          <dt>{t("Estimated amount", "预计获得")}</dt>
          <dd className="num">
            {side === "buy" ? `${compact(received)} ${coin.ticker}` : `${bnb(received, 3)} BNB`}
          </dd>
        </div>
        <div>
          <dt>{t("Fees", "手续费")}</dt>
          <dd className="num">{+(fee * 100).toFixed(2)}%</dd>
        </div>
      </dl>
      {overLimit && (
        <p className="bad">
          {t(
            `This is ${share.toFixed(1)}% of the supply. The limit is 2% per wallet until graduation.`,
            `相当于总量的 ${share.toFixed(1)}%。毕业前每个钱包的上限为 2%。`,
          )}
        </p>
      )}
      {graduates && (
        <p className="trade-note">
          {t(
            "This buy will graduate the coin and create its pool. Gas is higher, and the price may differ after graduation.",
            "这笔买入将使代币毕业并创建流动性池，Gas 费用更高，毕业后的价格可能有所不同。",
          )}
        </p>
      )}
      <Btn type="submit" size="l" disabled={n <= 0 || overLimit}>
        {wallet.address
          ? side === "buy"
            ? t("Buy", "买入")
            : t("Sell", "卖出")
          : t("Connect to trade", "连接钱包后交易")}
      </Btn>
      {note && (
        <p className="trade-note" role="status">
          {note}
        </p>
      )}
    </form>
  );
}
