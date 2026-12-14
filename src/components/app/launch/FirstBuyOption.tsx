"use client";
import { bnb } from "@/lib/curve";
import { useLang } from "@/lib/i18n";
import { FIRST_MAX, launchCost, percent } from "@/lib/launch";
import { Option, Range, type OptionProps } from "./Option";

export function FirstBuyOption({ setup, update, ...panel }: OptionProps) {
  const { t } = useLang();
  return (
    <Option
      id="first"
      icon="first"
      title={t("Your first buy", "你的首笔买入")}
      text={t("Executed in the first block, before public trading.", "在首个区块执行，早于公开交易。")}
      value={
        setup.first
          ? `${percent(setup.first)} · ${bnb(launchCost(setup).firstBuy, 3)} BNB`
          : t("None", "不买")
      }
      {...panel}
    >
      <div className="slide">
        <Range
          label={t("Your first buy", "你的首笔买入")}
          min={0}
          max={FIRST_MAX}
          step={0.1}
          value={setup.first}
          onChange={(first) => update({ first, badge: { ...setup.badge, on: first > 0 && setup.badge.on } })}
        />
        <b className="num">{percent(setup.first)}</b>
      </div>
      <p className="hint">
        {t(
          `Up to ${FIRST_MAX}% of the supply. The purchase is public.`,
          `最多为总量的 ${FIRST_MAX}%，买入记录公开可查。`,
        )}
      </p>
    </Option>
  );
}
