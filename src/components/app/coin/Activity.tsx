"use client";
import { bnb } from "@/lib/curve";
import { useLang } from "@/lib/i18n";
import type { Mark, Sim } from "@/lib/sim";

/** the latest trades by Maker and the Floor, and the large sells they reacted to */
export function Activity({ sim }: { sim: Sim }) {
  const { t } = useLang();
  const trades = sim.marks.slice(-6).reverse();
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
              {Math.max(1, Math.round((sim.step - m.i) * 0.6))}
              {t("s", " 秒")}
            </em>
          </li>
        ))}
        {!trades.length && <li className="none">{t("No activity yet.", "暂无动态。")}</li>}
      </ul>
    </section>
  );
}
