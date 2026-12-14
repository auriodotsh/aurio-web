"use client";
import { FeeMixer } from "@/components/FeeMixer";
import { useLang } from "@/lib/i18n";
import { FEE_MIN, PLATFORM_FEES, feeMax, percent } from "@/lib/launch";
import { Amount } from "../FloorEditor";
import { Chips, Option, type OptionProps } from "./Option";
import { Recipients } from "./Recipients";

export function FeeOption({ setup, update, error, ...panel }: OptionProps & { error?: string }) {
  const { t } = useLang();
  return (
    <Option
      id="fee"
      icon="percent"
      title={t("Trading fee", "交易手续费")}
      text={t("Charged on every trade and split as you choose.", "每笔交易收取，分配比例由你设定。")}
      value={percent(setup.fee)}
      {...panel}
    >
      <div className="optrow">
        <Chips
          label={t("Fee", "手续费")}
          value={setup.fee}
          onPick={(v) => update({ fee: v })}
          items={
            [
              [1, "1%"],
              [2, "2%"],
              [3, "3%"],
              [5, "5%"],
            ] as const
          }
        />
        <label className="orset">
          {t("or", "或")}{" "}
          <Amount
            value={setup.fee}
            max={feeMax(setup)}
            step={0.5}
            label={t("Custom fee", "自定义手续费")}
            onChange={(v) => update({ fee: v })}
          />{" "}
          %
        </label>
      </div>
      <p className="hint">
        {t(
          `Traders pay about ${percent(setup.fee + PLATFORM_FEES)} in total on the curve: your fee, AURIO's 0.25% and Flap's 1%. Choose from ${FEE_MIN}% to ${feeMax(setup)}%. The fee is fixed at launch.`,
          `内盘阶段，交易者合计支付约 ${percent(setup.fee + PLATFORM_FEES)}：你设定的手续费、AURIO 的 0.25% 和 Flap 的 1%。可设范围为 ${FEE_MIN}% 至 ${feeMax(setup)}%，发射后不可更改。`,
        )}
      </p>
      <FeeMixer mix={setup.mix} onChange={(m) => update({ mix: m })} skip={setup.maker.on ? -1 : 0} />
      {setup.mix[3] > 0 && <Recipients setup={setup} update={update} error={error} />}
    </Option>
  );
}
