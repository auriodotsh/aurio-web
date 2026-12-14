"use client";
import { money, useBnb } from "@/lib/bnb-price";
import { bnb } from "@/lib/curve";
import { useLang } from "@/lib/i18n";
import type { Coin } from "@/lib/store";
import { AddBnb } from "./AddBnb";

export function FloorCard({ coin }: { coin: Coin }) {
  const { t } = useLang();
  const usd = useBnb();
  return (
    <section className="split floorcard">
      <h2>{t("Floor", "托底")}</h2>
      <ul>
        {[...coin.sim.orders]
          .sort((a, b) => b.cap - a.cap)
          .map((o) => (
            <li key={o.cap} data-used={o.left <= 0.001}>
              <span className="num">{money(o.cap * coin.scale, usd)}</span>
              <i>
                <b style={{ transform: `scaleX(${o.left / o.bnb})` }} />
              </i>
              <b className="num">{bnb(o.left)} BNB</b>
            </li>
          ))}
      </ul>
      {coin.setup?.floor.open && (
        <AddBnb
          label={t("Add to the Floor", "为托底添加 BNB")}
          note={t("Unused BNB can be withdrawn at any time.", "未使用的 BNB 可随时取回。")}
        />
      )}
    </section>
  );
}
