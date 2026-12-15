"use client";
import { CREATOR, CREATOR_MAX, FeeMixer, HOLDERS_MIN, MAKER } from "@/components/FeeMixer";
import { useLang } from "@/lib/i18n";
import { FEE_MIN, PLATFORM_FEES, FEE_MAX, percent, splitLine } from "@/lib/launch";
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
      text={t(
        "Charged on every trade and split between Maker, holders and you.",
        "每笔交易收取，在 Maker、持币者和你之间分配。",
      )}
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
            max={FEE_MAX}
            step={0.5}
            label={t("Custom fee", "自定义手续费")}
            onChange={(v) => update({ fee: v })}
          />{" "}
          %
        </label>
      </div>
      <p className="hint">
        {t(
          `Traders pay about ${percent(setup.fee + PLATFORM_FEES)} in total on the curve: your coin fee, AURIO's 0.25% on top and Flap's 1%. Choose from ${FEE_MIN}% to ${FEE_MAX}%. The fee is fixed at launch.`,
          `内盘阶段，交易者合计支付约 ${percent(setup.fee + PLATFORM_FEES)}：你设定的代币手续费、另计的 AURIO 0.25% 和 Flap 的 1%。可设范围为 ${FEE_MIN}% 至 ${FEE_MAX}%，发射后不可更改。`,
        )}
      </p>
      <FeeMixer mix={setup.mix} onChange={(m) => update({ mix: m })} skip={setup.maker.on ? -1 : MAKER} />
      <p className="hint">
        <b>{splitLine(t, setup.fee, setup.mix)}</b>{" "}
        {t(
          `The creator gets ${CREATOR_MAX}% at most. Holders get 0%, or ${HOLDERS_MIN}% and more, and claim it as BNB on the coin's page. ${setup.maker.on ? "Maker gets the rest." : "Without Maker, holders get the rest."} The split is fixed at launch.`,
          `创建者最多 ${CREATOR_MAX}%。持币者为 0% 或不低于 ${HOLDERS_MIN}%，可在代币页面以 BNB 领取。${setup.maker.on ? "其余归 Maker。" : "未开启 Maker 时，其余归持币者。"}分配比例发射后不可更改。`,
        )}
      </p>
      {setup.mix[CREATOR] > 0 && <Recipients setup={setup} update={update} error={error} />}
    </Option>
  );
}
