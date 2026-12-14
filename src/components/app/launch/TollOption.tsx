"use client";
import { useLang } from "@/lib/i18n";
import { AURIO_FEE, TAX_MAX, TOLL_DAYS, TOLL_MIN, buyTax, percent, sellTax, withMaker } from "@/lib/launch";
import { Chips, Option, Range, type OptionProps } from "./Option";

export function TollOption({ setup, update, ...panel }: OptionProps) {
  const { t } = useLang();
  const { sell, days } = setup.toll;
  // what is above the coin's own fee goes to Maker, so there has to be one
  const toggle = (on: boolean) => {
    const next = on && !setup.maker.on ? withMaker(setup, true) : setup;
    update({ ...next, toll: { ...setup.toll, on } });
  };
  const normal = setup.fee + AURIO_FEE;
  return (
    <Option
      id="toll"
      icon="gate"
      title={t("Exit Toll", "离场费")}
      text={t(
        "After graduation, buys are free and only sells pay a fee.",
        "毕业后买入免手续费，仅卖出时收取费用。",
      )}
      value={percent(sell)}
      on={setup.toll.on}
      onToggle={toggle}
      {...panel}
    >
      <div className="slide">
        <Range
          label={t("Sell fee", "卖出费率")}
          min={TOLL_MIN}
          max={TAX_MAX}
          step={0.25}
          value={sell}
          onChange={(v) => update({ toll: { ...setup.toll, sell: v } })}
        />
        <b className="num">{percent(sell)}</b>
      </div>
      <Chips
        label={t("How long it lasts", "持续时间")}
        value={days}
        onPick={(v) => update({ toll: { ...setup.toll, days: v } })}
        items={TOLL_DAYS.map(
          (d) => [d, d === 365 ? t("1 year", "1 年") : t(`${d} days`, `${d} 天`)] as const,
        )}
      />
      <dl className="two">
        <div>
          <dt>{t("Buy fee", "买入费率")}</dt>
          <dd className="num">{percent(buyTax(setup))}</dd>
        </div>
        <div>
          <dt>{t("Sell fee", "卖出费率")}</dt>
          <dd className="num">{percent(sellTax(setup))}</dd>
        </div>
      </dl>
      <p className="hint">
        {sell > normal
          ? t(
              `Includes AURIO's 0.25%. The part above your normal ${percent(normal)} goes to Maker.`,
              `已包含 AURIO 的 0.25%。超出正常费率 ${percent(normal)} 的部分归 Maker。`,
            )
          : t(
              `Includes AURIO's 0.25%. This is not above your normal ${percent(normal)}, so nothing extra goes to Maker.`,
              `已包含 AURIO 的 0.25%。该费率未超出正常费率 ${percent(normal)}，因此没有额外部分归 Maker。`,
            )}
        {t(
          " When it ends, trades on PancakeSwap pay no coin fee, so the fee split earns nothing more. Fixed at launch.",
          "到期后，在 PancakeSwap 上交易不再收取代币手续费，手续费分配也不再产生收益。发射后不可更改。",
        )}
      </p>
    </Option>
  );
}
