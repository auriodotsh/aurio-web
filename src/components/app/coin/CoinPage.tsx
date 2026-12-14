"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useBnb } from "@/lib/bnb-price";
import { useLang } from "@/lib/i18n";
import { findCoin, hrefOf, progressOf, setExamples, useCoins } from "@/lib/store";
import { lift } from "@/lib/wipe";
import { CandleChart } from "../CandleChart";
import { CoinArt } from "../CoinArt";
import { Empty } from "../bits";
import { Activity } from "./Activity";
import { CoinHeader } from "./CoinHeader";
import { Custody } from "./Custody";
import { FeeSplit } from "./FeeSplit";
import { FloorCard } from "./FloorCard";
import { LaunchSettings } from "./LaunchSettings";
import { MakerCard } from "./MakerCard";
import { TradePanel } from "./TradePanel";

export function CoinPage({ id }: { id: string }) {
  const { t } = useLang();
  const { coins, ready, examples } = useCoins();
  const usd = useBnb();
  // after a launch the red cover lifts once this page is here
  useEffect(() => {
    if (ready) lift();
  }, [ready, id]);

  if (!ready)
    return (
      <div className="loading" aria-hidden="true">
        <i />
        <i />
      </div>
    );
  const coin = findCoin(id);
  if (!coin)
    return (
      <Empty
        title={t("Coin not found", "未找到该代币")}
        text={t(
          "Coins launched in the preview are removed when the page reloads.",
          "在预览版中发射的代币会在刷新页面后移除。",
        )}
        href="/app"
        cta={t("View all coins", "查看所有代币")}
      />
    );
  if (!coin.mine && !examples)
    return (
      <Empty
        title={t("This is a sample coin", "这是示例代币")}
        text={t("Sample data is turned off.", "示例数据已关闭。")}
        cta={t("Turn on", "开启")}
        onClick={() => setExamples(true)}
      />
    );

  const { sim, setup } = coin;
  const graduated = coin.stage === "graduated";
  const progress = progressOf(coin);
  const copies = coins.filter((c) => c.copyOf === coin.ticker && c !== coin);
  return (
    <div className="coin">
      <CoinHeader coin={coin} />
      <div className="coin-grid">
        <div className="coin-main">
          <div className="chart">
            <CandleChart
              coin={coin}
              usd={usd}
              labels={{ maker: t("Maker bought", "Maker 买入"), floor: t("Floor", "托底") }}
            />
            <div className="grad">
              <span>{graduated ? t("Graduated", "已毕业") : t("To graduation", "毕业进度")}</span>
              <i>
                <b style={{ transform: `scaleX(${progress})` }} />
              </i>
              <em className="num">
                {graduated
                  ? "100%"
                  : t(`${Math.round(progress * 100)}% of 16 BNB`, `16 BNB 的 ${Math.round(progress * 100)}%`)}
              </em>
            </div>
          </div>
          <Activity coin={coin} />
          {copies.length > 0 && (
            <section className="feed">
              <h2>{t("Coins reusing this ticker", "使用相同符号的代币")}</h2>
              {copies.map((x) => (
                <Link key={x.id} href={hrefOf(x)} className="copy-row">
                  <CoinArt look={x.look} image={x.image} size={34} round />
                  <b>{x.name}</b>
                  <span>
                    {t("paid the ticker fee to this coin's Maker", "已向该代币的 Maker 支付符号费")}
                  </span>
                </Link>
              ))}
            </section>
          )}
          <Custody graduated={graduated} />
        </div>
        <aside className="coin-side">
          <TradePanel coin={coin} />
          <FeeSplit coin={coin} />
          {setup && <LaunchSettings setup={setup} graduated={graduated} makerEmpty={!sim.budget} />}
          {sim.orders.length > 0 && <FloorCard coin={coin} />}
          {sim.budget > 0 && <MakerCard coin={coin} />}
        </aside>
      </div>
    </div>
  );
}
