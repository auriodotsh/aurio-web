"use client";
import { useLang } from "@/lib/i18n";
import { Empty } from "./bits";

export function BurnWallet() {
  const { t } = useLang();
  return (
    <>
      <section className="sunhead">
        <div className="sunhead-sun" aria-hidden="true" />
        <svg viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 96C180 20 320 60 520 92S900 30 1200 84V200H0Z" fill="#5c0119" />
          <path d="M0 142C240 92 420 152 680 128S1040 84 1200 132V200H0Z" fill="#3f0011" />
        </svg>
        <div>
          <h1>{t("Burn Wallet", "销毁钱包")}</h1>
          <p>
            {t(
              "A public contract that buys back and burns the ten busiest AURIO coins each week.",
              "公开合约，每周买入并销毁最活跃的十个 AURIO 代币。",
            )}
          </p>
        </div>
      </section>
      <div className="burn-cols">
        <section className="burn-list">
          <h2>{t("This week", "本周")}</h2>
          <Empty
            title={t("No burns yet", "暂无销毁记录")}
            text={t("Every burn transaction will be listed here.", "每笔销毁交易都会显示在这里。")}
          />
        </section>
        <section className="burn-how">
          <h2>{t("How it works", "运作方式")}</h2>
          <ol>
            <li>
              <b>{t("Funding", "资金来源")}</b>
              <p>
                {t(
                  "5% of the BNB added to each Maker is sent here. Balances are kept per coin.",
                  "存入各 Maker 的 BNB 有 5% 转入此处，每个代币单独记账。",
                )}
              </p>
            </li>
            <li>
              <b>{t("Buyback", "买入")}</b>
              <p>
                {t(
                  "The contract buys each coin on the open market: at most 0.25 BNB a buy, 1 BNB in any hour and 10 BNB in any day, per coin. AURIO's keeper runs it. If the keeper is silent for 24 hours, anyone can, for coins that have graduated.",
                  "合约在公开市场上买入各个代币：每个代币单笔最多 0.25 BNB，任意一小时最多 1 BNB，任意一天最多 10 BNB。由 AURIO 的 keeper 执行；如果 keeper 连续 24 小时没有响应，任何人都可以对已毕业的代币执行。",
                )}
              </p>
            </li>
            <li>
              <b>{t("Burn", "销毁")}</b>
              <p>
                {t(
                  "The coins are sent to a burn address in the same transaction.",
                  "买入的代币在同一笔交易中转入销毁地址。",
                )}
              </p>
            </li>
            <li>
              <b>{t("Failed coins", "失败代币")}</b>
              <p>
                {t(
                  "A failed coin's fees for Maker and AURIO, and its Maker's BNB, go to $AURIO buybacks. Of the $AURIO bought with AURIO's 0.25%, half is burned and half goes to Points. Everything else bought is burned.",
                  "失败代币归 Maker 和 AURIO 的手续费，以及其 Maker 中的 BNB，将用于回购 $AURIO。用 AURIO 0.25% 买入的 $AURIO 一半销毁、一半归入积分，其余买入的全部销毁。",
                )}
              </p>
            </li>
          </ol>
          <p>
            {t(
              "Fees from $AURIO are only used to buy and burn $AURIO.",
              "$AURIO 产生的手续费仅用于买入并销毁 $AURIO。",
            )}
          </p>
        </section>
      </div>
    </>
  );
}
