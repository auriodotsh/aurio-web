"use client";
import { useLang } from "@/lib/i18n";
import { STOCKS, pairName } from "@/lib/launch";
import { Chips, Option, type OptionProps } from "./Option";

export function PairOption({ setup, update, ...panel }: OptionProps) {
  const { t } = useLang();
  return (
    <Option
      id="pair"
      icon="pair"
      title={t("Pair", "交易对")}
      text={t("The asset your coin trades against.", "与你的代币配对交易的资产。")}
      value={pairName(setup)}
      {...panel}
    >
      <Chips
        label={t("Pair", "交易对")}
        value={setup.pair}
        onPick={(v) => update({ pair: v })}
        items={
          [
            ["BNB", "BNB"],
            ["USD1", "USD1"],
            ["USDT", "USDT"],
            ["stock", t("Stock", "股票")],
          ] as const
        }
      />
      {setup.pair === "stock" && (
        <Chips
          label={t("Stock", "股票")}
          value={setup.stock}
          onPick={(v) => update({ stock: v })}
          items={STOCKS}
        />
      )}
      <p className="hint">
        {setup.pair === "stock"
          ? t(
              "Available once Flap supports this stock. Not available to people in the US.",
              "Flap 支持该股票后开放，不面向美国用户。",
            )
          : setup.pair === "BNB"
            ? t("The default pair, available first.", "默认交易对，最先开放。")
            : t("Available once Flap supports it for new launches.", "Flap 支持新币使用后开放。")}
      </p>
    </Option>
  );
}
