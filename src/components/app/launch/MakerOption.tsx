"use client";
import { Switch } from "@/components/ui";
import { bnb, duration, estimate } from "@/lib/curve";
import { useLang } from "@/lib/i18n";
import { PACES, type Setup, withMaker } from "@/lib/launch";
import { Amount } from "../FloorEditor";
import { Chips, Option, Range, type OptionProps } from "./Option";

export function MakerOption({ setup, update, ...panel }: OptionProps) {
  const { t, lang } = useLang();
  const { maker } = setup;
  const change = (next: Partial<Setup["maker"]>) => update({ maker: { ...maker, ...next } });
  const pace = PACES[maker.pace];
  const plan = estimate({ budget: maker.bnb, launchShare: maker.share, every: pace });
  return (
    <Option
      id="maker"
      icon="maker"
      title={t("Market maker", "做市商")}
      text={t(
        "A team-run market maker for your coin, funded by the BNB you give it and its part of the fees.",
        "由团队运行的代币做市商，资金来自你存入的 BNB 和手续费分成。",
      )}
      value={maker.bnb ? `${bnb(maker.bnb)} BNB` : t("From fees", "由手续费注入")}
      on={maker.on}
      onToggle={(on) => update(withMaker(setup, on))}
      {...panel}
    >
      <div className="slide">
        <Range
          label={t("BNB in Maker", "存入 Maker 的 BNB")}
          min={0}
          max={10}
          step={0.1}
          value={Math.min(10, maker.bnb)}
          onChange={(bnb) => change({ bnb })}
        />
        <label className="orset">
          <Amount
            value={maker.bnb}
            max={100}
            label={t("BNB in Maker", "存入 Maker 的 BNB")}
            onChange={(v) => change({ bnb: v })}
          />{" "}
          BNB
        </label>
      </div>
      {maker.bnb > 0 ? (
        <>
          <dl className="two">
            <div>
              <dt>{t("Launch buying lasts", "开盘买入时长")}</dt>
              <dd className="num">{duration(plan.seconds, lang === "zh")}</dd>
              <p className="hint">
                {t(`${bnb(plan.size)} BNB every ${pace} seconds`, `每 ${pace} 秒买入 ${bnb(plan.size)} BNB`)}
              </p>
            </div>
            <div>
              <dt>{t("Buyback limit", "买回上限")}</dt>
              <dd className="num">{bnb(plan.hour)} BNB</dd>
              <p className="hint">
                {t(
                  "Refills over an hour. Larger sells are slowed, not stopped",
                  "一小时内逐步恢复。更大额的卖出只能减缓，无法阻止",
                )}
              </p>
            </div>
          </dl>
          <div className="maker-share">
            <span>
              {t("Launch buys", "开盘买入")} <b className="num">{Math.round(maker.share * 100)}%</b>
            </span>
            <span>
              <b className="num">{100 - Math.round(maker.share * 100)}%</b>{" "}
              {t("Reserve for buybacks", "承接储备")}
            </span>
            <Range
              label={t("Share for launch buys", "开盘买入占比")}
              min={0.1}
              max={0.9}
              step={0.05}
              value={maker.share}
              onChange={(share) => change({ share })}
            />
          </div>
        </>
      ) : (
        <p className="hint">
          {t(
            "Maker starts empty and is funded by its share of the fees.",
            "Maker 初始余额为零，由手续费分成注入资金。",
          )}
        </p>
      )}
      <div className="optrow">
        <span className="hint">{t("Pace", "节奏")}</span>
        <Chips
          label={t("Pace", "节奏")}
          value={maker.pace}
          onPick={(v) => change({ pace: v })}
          items={
            [
              [0, t("Slow", "慢")],
              [1, t("Medium", "中")],
              [2, t("Fast", "快")],
            ] as const
          }
        />
      </div>
      <div className="flip" onClick={() => change({ boost: !maker.boost })}>
        <span>
          <b>{t("Boost", "注资")}</b>
          {t("Allow anyone to add BNB to your Maker", "允许任何人向你的 Maker 添加 BNB")}
        </span>
        <Switch on={maker.boost} onChange={(v) => change({ boost: v })} label={t("Boost", "注资")} />
      </div>
      <p className="hint">
        {t(
          "Maker is run by the AURIO team: its keeper decides when Maker trades. The contracts decide how much and at what price, and nobody can withdraw its BNB. It is not refundable, and 5% goes to the weekly burn. If the coin fails, Maker's BNB goes to $AURIO buybacks (for a coin with another pair, to that pair's weekly burn).",
          "Maker 由 AURIO 团队运行：何时交易由其 keeper 决定，交易数量和价格由合约决定，任何人都无法提取其中的 BNB。资金不予退还，其中 5% 用于每周销毁。如果代币未能毕业，Maker 中的 BNB 将用于回购 $AURIO（其他配对资产的代币则转入该配对资产的每周销毁）。",
        )}
      </p>
    </Option>
  );
}
