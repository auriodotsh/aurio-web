"use client";
import { flapName, flapWhy } from "@/lib/flap";
import { useLang } from "@/lib/i18n";

/** who holds the BNB and the liquidity */
export function Custody({ graduated }: { graduated: boolean }) {
  const { t } = useLang();
  return (
    <section className="feed heldby">
      <h2>{t("Custody", "资金保管")}</h2>
      <dl>
        <div>
          <dt>{flapName(t)}</dt>
          <dd>
            {graduated
              ? t(
                  "This coin has graduated. Its liquidity is in a PancakeSwap pool created by Flap's contract.",
                  "该代币已毕业，流动性位于由 Flap 合约创建的 PancakeSwap 池中。",
                )
              : flapWhy(t)}
            {t(" It can be traded on any terminal that supports Flap.", "凡支持 Flap 的交易终端均可交易。")}
          </dd>
        </div>
        <div>
          <dt>AURIO</dt>
          <dd>
            {t(
              "Maker, Floor and the fee contract are operated by AURIO and hold their own BNB. They have not been audited yet.",
              "Maker、托底和手续费合约由 AURIO 运营，各自持有 BNB，尚未经过审计。",
            )}
          </dd>
        </div>
      </dl>
    </section>
  );
}
