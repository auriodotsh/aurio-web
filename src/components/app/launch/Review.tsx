"use client";
import { Btn } from "@/components/ui";
import { money, useBnb } from "@/lib/bnb-price";
import { bnb, marketCap } from "@/lib/curve";
import { flapName, flapWhy } from "@/lib/flap";
import { useLang } from "@/lib/i18n";
import { type Setup, firstBuyCost, launchCost, pairName, percent } from "@/lib/launch";
import type { Coin } from "@/lib/store";
import { CoinArt } from "../CoinArt";

/** the coin as it will launch, and what it costs */
export function Review({
  setup,
  name,
  ticker,
  image,
  original,
}: {
  setup: Setup;
  name: string;
  ticker: string;
  image?: string;
  original?: Coin;
}) {
  const { t } = useLang();
  const usd = useBnb();
  const cost = launchCost(setup, original?.mins);
  const summary = [
    t(`${percent(setup.fee)} fee`, `手续费 ${percent(setup.fee)}`),
    setup.pair !== "BNB" && t(`Paired with ${pairName(setup)}`, `${pairName(setup)} 交易对`),
    setup.maker.on && t("Market maker", "做市商"),
    setup.floor.on &&
      t(`${setup.floor.levels.length} Floor orders`, `${setup.floor.levels.length} 个托底买单`),
    setup.toll.on && t(`Exit Toll +${percent(setup.toll.extra)}`, `离场费 +${percent(setup.toll.extra)}`),
    setup.badge.on &&
      setup.first > 0 &&
      t(`Creator buy locked ${setup.badge.months} mo`, `创建者首笔买入锁定 ${setup.badge.months} 个月`),
    setup.takeover.on &&
      t(`Takeover after ${setup.takeover.days} days`, `${setup.takeover.days} 天无操作后可接管`),
  ].filter((x): x is string => !!x);
  return (
    <aside className="review">
      <div className="pass">
        <div className="pass-art">
          {image ? <CoinArt look={0} image={image} size={96} /> : <span className="pass-hole" />}
        </div>
        <b>{name || t("Your coin", "你的代币")}</b>
        <span>{ticker || t("TICKER", "代币符号")}</span>
        <p className="num">
          {t("Starts at", "起始市值")} {money(marketCap(firstBuyCost(setup.first)), usd)}
        </p>
      </div>
      <div className="sum">
        <dl>
          {setup.first > 0 && (
            <div>
              <dt>{t("Your first buy", "你的首笔买入")}</dt>
              <dd className="num">{bnb(cost.firstBuy, 3)} BNB</dd>
            </div>
          )}
          {setup.floor.on && (
            <div>
              <dt>{t("Floor", "托底")}</dt>
              <dd className="num">{bnb(cost.floor)} BNB</dd>
            </div>
          )}
          {cost.maker > 0 && (
            <div>
              <dt>Maker</dt>
              <dd className="num">{bnb(cost.maker)} BNB</dd>
            </div>
          )}
          {original && (
            <div>
              <dt>{t("Ticker fee", "符号费")}</dt>
              <dd className="num">{cost.ticker.toFixed(2)} BNB</dd>
            </div>
          )}
          <div>
            <dt>{t("Launch fee", "发射费")}</dt>
            <dd>{t("None", "无")}</dd>
          </div>
          <div className="sum-all">
            <dt>{t("Total", "合计")}</dt>
            <dd className="num">
              {cost.total.toFixed(3)} BNB{usd && <small>{money(cost.total, usd)}</small>}
            </dd>
          </div>
        </dl>
        <ul className="sum-set">
          {summary.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </div>
      <Btn type="submit" size="l" className="launch-go">
        {t("Launch in preview", "在预览中发射")}
      </Btn>
      <p className="sum-note">
        {t(
          "Preview only. No transaction is sent and no BNB is spent.",
          "仅为预览，不会发送交易，也不会花费 BNB。",
        )}
      </p>
      <p className="sum-note">
        <b>
          {flapName(t)}
          {t(". ", "。")}
        </b>
        {flapWhy(t)}
        {t(
          " Maker and Floor are AURIO contracts and open after a separate review.",
          "Maker 和托底为 AURIO 自有合约，完成单独审查后开放。",
        )}
      </p>
    </aside>
  );
}
