"use client";
import { PairBadge } from "@/components/PairBadge";
import { useLang } from "@/lib/i18n";
import { type Pair, pairName } from "@/lib/launch";
import { type Asset, type PairKind, STABLES, STOCKS } from "@/lib/pairs";
import { useStocksBlocked } from "@/lib/region";
import { Chips, Option, type OptionProps } from "./Option";

/** a grid of assets to pick from, each with its ticker badge */
function Assets({
  label,
  items,
  value,
  onPick,
  disabled,
}: {
  label: string;
  items: readonly Asset[];
  value: string;
  onPick: (ticker: string) => void;
  disabled?: boolean;
}) {
  const { t } = useLang();
  return (
    <div className="assets" role="group" aria-label={label} data-disabled={disabled}>
      {items.map((a) => (
        <button
          key={a.ticker}
          type="button"
          aria-pressed={value === a.ticker}
          disabled={disabled}
          onClick={() => onPick(a.ticker)}
        >
          <PairBadge ticker={a.ticker} kind={a.kind} size={34} />
          <span>
            <b>{a.ticker}</b>
            <small>{t(a.name, a.zh)}</small>
          </span>
        </button>
      ))}
    </div>
  );
}

export function PairOption({ setup, update, ...panel }: OptionProps) {
  const { t } = useLang();
  const blocked = useStocksBlocked();
  const kind: PairKind = setup.pair === "BNB" ? "bnb" : setup.pair === "stock" ? "stock" : "stable";
  const name = pairName(setup);
  const pickKind = (k: PairKind) =>
    update({ pair: k === "bnb" ? "BNB" : k === "stock" ? "stock" : setup.pair === "USDT" ? "USDT" : "USD1" });
  return (
    <Option
      id="pair"
      icon="pair"
      title={t("Pair with", "配对资产")}
      text={t("What your coin trades against.", "你的代币以何种资产交易。")}
      value={name}
      {...panel}
    >
      <Chips
        label={t("Pair with", "配对资产")}
        value={kind}
        onPick={pickKind}
        items={
          [
            ["bnb", "BNB"],
            ["stable", t("Stablecoin", "稳定币")],
            ["stock", t("Stock", "股票")],
          ] as const
        }
      />
      {kind === "stable" && (
        <Assets
          label={t("Stablecoin", "稳定币")}
          items={STABLES}
          value={setup.pair}
          onPick={(v) => update({ pair: v as Pair })}
        />
      )}
      {kind === "stock" && (
        <>
          <Assets
            label={t("Stock", "股票")}
            items={STOCKS}
            value={setup.stock}
            onPick={(v) => update({ stock: v })}
            disabled={blocked}
          />
          <p className="pair-note" data-blocked={blocked} role={blocked ? "alert" : undefined}>
            {blocked
              ? t(
                  "Tokenized stocks aren't available to US persons, so stock pairs are closed where you are.",
                  "代币化股票不面向美国人士，因此你所在地区无法使用股票交易对。",
                )
              : t(
                  "Tokenized stocks (bStocks) on BNB Chain. Not available to US persons.",
                  "BNB Chain 上的代币化股票（bStocks）。不面向美国人士。",
                )}
          </p>
        </>
      )}
      <p className="hint">
        {kind === "bnb"
          ? t(
              "The default. Fees, holder dividends, Maker, Floor and buybacks are all in BNB.",
              "默认选项。手续费、持币者分红、Maker、托底和回购均以 BNB 计。",
            )
          : t(
              `In development: opens once Flap switches ${name} on for new coins. Fees, holder dividends, Maker, Floor and buybacks are then all in ${name}.`,
              `开发中：待 Flap 为新币开放 ${name} 后可用。届时手续费、持币者分红、Maker、托底和回购均以 ${name} 计。`,
            )}
      </p>
    </Option>
  );
}
