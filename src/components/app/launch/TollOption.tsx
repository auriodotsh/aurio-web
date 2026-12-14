"use client";
import { useLang } from "@/lib/i18n";
import { buyTax, percent, sellTax, tollMax, withMaker } from "@/lib/launch";
import { Option, Range, type OptionProps } from "./Option";

export function TollOption({ setup, update, ...panel }: OptionProps) {
  const { t } = useLang();
  // the added fee goes to Maker, so there has to be one
  const toggle = (on: boolean) => {
    const next = on && !setup.maker.on ? withMaker(setup, true) : setup;
    update({ ...next, toll: { ...setup.toll, on } });
  };
  return (
    <Option
      id="toll"
      icon="gate"
      title={t("Exit Toll", "离场费")}
      text={t(
        "After graduation, buys are free and sells pay a higher fee. The difference goes to Maker.",
        "毕业后买入免手续费，卖出费率更高，多出的部分归 Maker。",
      )}
      value={`+${percent(setup.toll.extra)}`}
      on={setup.toll.on}
      onToggle={toggle}
      {...panel}
    >
      <div className="slide">
        <Range
          label={t("Added sell fee", "卖出附加费率")}
          min={0.5}
          max={tollMax(setup)}
          step={0.25}
          value={setup.toll.extra}
          onChange={(extra) => update({ toll: { ...setup.toll, extra } })}
        />
        <b className="num">+{percent(setup.toll.extra)}</b>
      </div>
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
        {t(
          "Includes AURIO's 0.25%. The maximum sell fee is 10%. Fixed at launch.",
          "已包含 AURIO 的 0.25%。卖出费率最高 10%，发射后不可更改。",
        )}
      </p>
    </Option>
  );
}
