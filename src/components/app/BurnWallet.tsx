"use client";
import Link from "next/link";
import { money, useBnb } from "@/lib/bnb-price";
import { useLang } from "@/lib/i18n";
import { capOf, hrefOf, useCoins } from "@/lib/store";
import { Empty } from "./bits";
import { CoinArt } from "./CoinArt";

export function BurnWallet() {
  const { t } = useLang();
  const { coins, ready } = useCoins();
  const usd = useBnb();
  const top = [...coins].sort((a, b) => capOf(b) - capOf(a)).slice(0, 10);
  // an example pot, split equally like the contract does
  const pot = 4;
  if (!ready)
    return (
      <div className="loading" aria-hidden="true">
        <i />
        <i />
      </div>
    );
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
              "A public contract that buys and burns the ten largest AURIO coins each week.",
              "公开合约，每周买入并销毁市值前十的 AURIO 代币。",
            )}
          </p>
        </div>
      </section>
      <div className="burn-cols">
        <section className="burn-list">
          <h2>{t("This week", "本周")}</h2>
          {top.length ? (
            <>
              <ol>
                {top.map((c, i) => {
                  const v = pot / top.length;
                  return (
                    <li key={c.id}>
                      <Link href={hrefOf(c)}>
                        <em className="num">{i + 1}</em>
                        <CoinArt look={c.look} image={c.image} size={40} round />
                        <span className="row-name">
                          <b>{c.name}</b>
                          <span>{c.ticker}</span>
                        </span>
                        <span className="num burn-cap">{money(capOf(c), usd)}</span>
                        <span className="burn-amt">
                          <b className="num">{v.toFixed(3)} BNB</b>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
              <p className="note">
                {t(
                  "Sample figures based on a 4 BNB pool, split equally.",
                  "示例数据：按 4 BNB 资金池平均分配。",
                )}
              </p>
            </>
          ) : (
            <Empty
              title={t("No burns yet", "暂无销毁记录")}
              text={t("Every burn transaction will be listed here.", "每笔销毁交易都会显示在这里。")}
              samples
            />
          )}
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
                  "The contract buys each coin on the open market in small orders.",
                  "合约在公开市场上分多笔小额买入各个代币。",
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
