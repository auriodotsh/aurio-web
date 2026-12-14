"use client";
import { ORDER, useSlotText } from "@/components/FeeMixer";
import { useLang } from "@/lib/i18n";
import type { Coin } from "@/lib/store";

export function FeeSplit({ coin }: { coin: Coin }) {
  const { t } = useLang();
  const slots = useSlotText();
  return (
    <section className="split">
      <h2>{t(`${coin.fee}% trading fee`, `${coin.fee}% 手续费分配`)}</h2>
      <div className="split-bar">
        {ORDER.map(
          (i) => coin.mix[i] > 0 && <i key={i} className={`seg-${i}`} style={{ flexGrow: coin.mix[i] }} />,
        )}
      </div>
      <ul>
        {ORDER.map(
          (i) =>
            coin.mix[i] > 0 && (
              <li key={i}>
                <i className={`seg-${i}`} />
                {slots[i].name}
                <b className="num">{coin.mix[i]}%</b>
              </li>
            ),
        )}
      </ul>
    </section>
  );
}
