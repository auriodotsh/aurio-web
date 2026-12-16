"use client";
import { Btn } from "@/components/ui";
import { money, useBnb } from "@/lib/bnb-price";
import { bnb, marketCap } from "@/lib/curve";
import { flapName, flapWhy } from "@/lib/flap";
import { useLang } from "@/lib/i18n";
import { type Setup, firstBuyCost, launchCost, pairName, percent, splitLine } from "@/lib/launch";
import { LAUNCHES_OPEN, closedNote } from "@/lib/launch-status";
import type { Listed } from "@/lib/listed";
import { useStocksBlocked } from "@/lib/region";
import { CoinArt } from "../CoinArt";

/** the coin as it will launch, and what it costs */
export function Review({
  setup,
  name,
  ticker,
  image,
  original,
  closed,
}: {
  setup: Setup;
  name: string;
  ticker: string;
  image?: string;
  original?: Listed;
  /** launches are not open (`LAUNCHES_OPEN`), and someone pressed the button */
  closed: boolean;
}) {
  const { t } = useLang();
  const usd = useBnb();
  const cost = launchCost(setup, original?.mins);
  const pair = pairName(setup);
  const stockBlocked = useStocksBlocked() && setup.pair === "stock";
  const summary = [
    splitLine(t, setup.fee, setup.mix),
    setup.pair !== "BNB" &&
      t(
        `Paired with ${pair}, in development. Amounts are shown in BNB and paid in ${pair} of the same value.`,
        `与 ${pair} 配对，开发中。金额以 BNB 显示，按同等价值以 ${pair} 支付。`,
      ),
    setup.maker.on && t("Market maker", "做市商"),
    setup.floor.on &&
      t(`${setup.floor.levels.length} Floor orders`, `${setup.floor.levels.length} 个托底买单`),
    setup.toll.on &&
      t(
        `Exit Toll ${percent(setup.toll.sell)} for ${setup.toll.days} days`,
        `离场费 ${percent(setup.toll.sell)}，为期 ${setup.toll.days} 天`,
      ),
    setup.badge.on &&
      setup.first > 0 &&
      t(
        `Creator buy locked ${setup.badge.months} mo in Flap's Token Locker`,
        `创建者首笔买入在 Flap 的 Token Locker 锁定 ${setup.badge.months} 个月`,
      ),
    setup.takeover.on &&
      t(
        `Takeover after ${setup.takeover.days} days, in development`,
        `${setup.takeover.days} 天无操作后可接管，开发中`,
      ),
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
        {t("Launch", "发射")}
      </Btn>
      {stockBlocked && (
        <p className="sum-note" role="alert">
          <b>{t("Tokenized stocks aren't available to US persons.", "代币化股票不面向美国人士。")}</b>
        </p>
      )}
      {!LAUNCHES_OPEN && (
        <p className="sum-note" role="status">
          <b>
            {closed
              ? closedNote(t)
              : t(
                  "Testnet phase: launches aren't open yet. You can try every setting.",
                  "测试网阶段：发射尚未开放，你可以试用所有设置。",
                )}
          </b>
        </p>
      )}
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
