"use client";
import Link from "next/link";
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
              "A public contract that buys back and burns coins launched on AURIO. Each week's pot goes to the ten coins that paid the most into it.",
              "一个公开合约，用于回购并销毁在 AURIO 上发射的代币。每周资金池分给当周注入最多的十个代币。",
            )}
          </p>
        </div>
      </section>
      <div className="burn-cols">
        <section className="burn-list">
          <h2>{t("This week", "本周")}</h2>
          <Empty
            level={3}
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
                  "5% of the BNB added to each Maker goes into the weekly pot. When the week is over, anyone can split it over the ten coins that paid the most in, by how much each paid. The contract ranks them; nobody picks the coins.",
                  "存入各 Maker 的 BNB 有 5% 进入每周资金池。一周结束后，任何人都可以把资金池分给注入最多的十个代币，按各自注入金额的比例分配。排名由合约完成，没有任何人挑选代币。",
                )}
              </p>
            </li>
            <li>
              <b>{t("Buyback", "回购")}</b>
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
                  "A failed coin's fees for Maker and AURIO, and its Maker's BNB, go to $AURIO buybacks. Of the $AURIO bought with AURIO's 0.25%, half is burned and half goes to Points. Everything else bought is burned. A coin paired with another token sends the same money to that pair's next weekly burn instead.",
                  "失败代币的手续费中归 Maker 和 AURIO 的部分，以及其 Maker 中的 BNB，都用于回购 $AURIO。其中用 AURIO 0.25% 买入的 $AURIO 一半销毁、一半归入积分，其余买入的全部销毁。与其他资产配对的代币，则把这部分资金转入该配对资产的下一次每周销毁。",
                )}
              </p>
            </li>
          </ol>
          <p>
            {t(
              "The contract has no withdraw: its money can only buy coins.",
              "该合约没有提取功能：其中的资金只能用于买入代币。",
            )}{" "}
            <Link href="/app/docs#burn" className="more">
              {t("All the rules", "查看完整规则")}
            </Link>
          </p>
        </section>
      </div>
    </>
  );
}
