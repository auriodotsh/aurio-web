"use client";
import { bnb } from "@/lib/curve";
import { useLang } from "@/lib/i18n";
import type { Mark } from "@/lib/sim";
import { type Coin, secondsAgo } from "@/lib/store";

/** the latest trades by Maker and the Floor, and the large sells they reacted to */
export function Activity({ coin }: { coin: Coin }) {
  const { t } = useLang();
  const trades = coin.sim.marks.slice(-6).reverse();
  const names: Record<Mark["kind"], string> = {
    launch: t("Maker buy", "Maker 买入"),
    catch: t("Maker buyback", "Maker 承接买入"),
    refill: t("Maker sell", "Maker 卖出"),
    dump: t("Sell", "卖出"),
    floor: t("Floor buy", "托底买入"),
  };
  return (
    <section className="feed">
      <h2>{t("Activity", "动态")}</h2>
      <ul>
        {trades.map((m) => (
          <li key={`${m.i}-${m.kind}`} data-kind={m.kind}>
            <i />
            <span>{names[m.kind]}</span>
            <b className="num">{bnb(m.bnb, 3)} BNB</b>
            <em className="num">
              {secondsAgo(coin, m)}
              {t("s", " 秒")}
            </em>
          </li>
        ))}
        {!trades.length && <li className="none">{t("No activity yet.", "暂无动态。")}</li>}
      </ul>
    </section>
  );
}
