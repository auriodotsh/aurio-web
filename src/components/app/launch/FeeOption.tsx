"use client";
import { CREATOR, CREATOR_MAX, FeeMixer, HOLDERS_MIN, MAKER } from "@/components/FeeMixer";
import { useLang } from "@/lib/i18n";
import {
  FEE_MAX,
  FEE_MIN,
  FLAP_FEE_GUESS,
  PLATFORM_FEES,
  creatorMaxOfTrade,
  pairName,
  percent,
  splitLine,
} from "@/lib/launch";
import { Amount } from "../FloorEditor";
import { Chips, Option, type OptionProps } from "./Option";
import { Recipients } from "./Recipients";

export function FeeOption({ setup, update, error, ...panel }: OptionProps & { error?: string }) {
  const { t } = useLang();
  // the creator's most at this fee, as a share of every trade
  const capped = `${+((setup.fee * CREATOR_MAX) / 100).toFixed(3)}%`;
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
          `Traders pay about ${percent(setup.fee + PLATFORM_FEES)} in total on the curve: your coin fee, AURIO's 0.25% on top, and Flap's own fee, about ${FLAP_FEE_GUESS}% (set by Flap, not final yet). Choose from ${FEE_MIN}% to ${FEE_MAX}%. The fee is fixed at launch.`,
          `内盘阶段，交易者合计支付约 ${percent(setup.fee + PLATFORM_FEES)}：你设定的代币手续费、另计的 AURIO 0.25%，以及 Flap 自己的手续费，约 ${FLAP_FEE_GUESS}%（由 Flap 设定，尚未最终确定）。可设范围为 ${FEE_MIN}% 至 ${FEE_MAX}%，发射后不可更改。`,
        )}
      </p>
      <FeeMixer
        mix={setup.mix}
        onChange={(m) => update({ mix: m })}
        skip={setup.maker.on ? -1 : MAKER}
        pair={pairName(setup)}
      />
      <p className="hint">
        <b>{splitLine(t, setup.fee, setup.mix)}</b>{" "}
        {t(
          `Holders get 0%, or ${HOLDERS_MIN}% and more, paid in ${pairName(setup)} and claimed from Flap's dividend contract for the coin. ${setup.maker.on ? "Maker, run by the AURIO team, gets the rest." : "Without Maker, holders get the rest."} The split is fixed at launch.`,
          `持币者为 0% 或不低于 ${HOLDERS_MIN}%，以 ${pairName(setup)} 支付，并从 Flap 为该代币设立的分红合约中领取。${setup.maker.on ? "其余归由 AURIO 团队运行的 Maker。" : "未开启 Maker 时，其余归持币者。"}分配比例发射后不可更改。`,
        )}
      </p>
      <p className="hint cap-note">
        <b>
          {t(
            `Creator: ${CREATOR_MAX}% of the coin fee at most.`,
            `创建者：最多为代币手续费的 ${CREATOR_MAX}%。`,
          )}
        </b>{" "}
        {t(
          `At the highest fee, ${FEE_MAX}%, that is ${creatorMaxOfTrade}% of every trade. With your ${percent(setup.fee)} fee it is ${capped} at most.`,
          `在最高费率 ${FEE_MAX}% 下，相当于每笔交易的 ${creatorMaxOfTrade}%。按你设定的 ${percent(setup.fee)} 费率，最多为 ${capped}。`,
        )}
      </p>
      {setup.mix[CREATOR] > 0 && <Recipients setup={setup} update={update} error={error} />}
    </Option>
  );
}
