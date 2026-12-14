"use client";
import { PetalTank } from "@/components/ui";
import { bnb } from "@/lib/curve";
import { useLang } from "@/lib/i18n";
import type { Mark } from "@/lib/sim";
import type { Coin } from "@/lib/store";
import { useModes } from "../bits";
import { AddBnb } from "./AddBnb";

export function MakerCard({ coin }: { coin: Coin }) {
  const { t } = useLang();
  const modes = useModes();
  const { sim } = coin;
  const spent = (kind: Mark["kind"]) =>
    sim.marks.reduce((total, m) => (m.kind === kind ? total + m.bnb : total), 0);
  return (
    <section className="mcard">
      <h2>{t("Market maker", "做市商")}</h2>
      <PetalTank level={Math.min(1, sim.cash / sim.budget)} className="mcard-tank" />
      <div>
        <p className="num mcard-cash">
          <b>{bnb(sim.cash)}</b> BNB
        </p>
        <p>{sim.cash < 0.004 ? t("No BNB left", "BNB 已用完") : modes[sim.mode]}</p>
      </div>
      <dl>
        <div>
          <dt>{t("Bought", "已买入")}</dt>
          <dd className="num">{bnb(spent("launch") + spent("catch"))}</dd>
        </div>
        <div>
          <dt>{t("Bought back", "承接买入")}</dt>
          <dd className="num">{bnb(spent("catch"))}</dd>
        </div>
        <div>
          <dt>{t("Recovered", "已回收")}</dt>
          <dd className="num">{bnb(spent("refill"))}</dd>
        </div>
      </dl>
      {(!coin.setup || coin.setup.maker.boost) && (
        <AddBnb
          label={t("Boost this Maker", "为 Maker 注资")}
          note={t(
            "Maker spends this BNB on the coin. It is not refundable.",
            "Maker 会将这些 BNB 用于该代币，不予退还。",
          )}
        />
      )}
    </section>
  );
}
