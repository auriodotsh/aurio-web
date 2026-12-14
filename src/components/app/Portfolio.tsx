"use client";
import { useLang } from "@/lib/i18n";
import { hrefOf, useCoins } from "@/lib/store";
import { short, useWallet } from "@/lib/wallet";
import Link from "next/link";
import { money, useBnb } from "@/lib/bnb-price";
import { capOf } from "@/lib/store";
import { Change, Empty } from "./bits";
import { changeOf } from "@/lib/store";
import { CoinArt } from "./CoinArt";

export function Portfolio() {
  const { t } = useLang();
  const w = useWallet();
  const usd = useBnb();
  const { coins } = useCoins();
  const mine = coins.filter((c) => c.mine);
  return (
    <>
      <div className="title">
        <div>
          <h1>{t("Portfolio", "资产")}</h1>
          <p>
            {w.address
              ? short(w.address)
              : t("Coins you hold and coins you have launched.", "你持有和发射的代币。")}
          </p>
        </div>
      </div>
      {w.address && (
        <dl className="facts">
          <div>
            <dt>BNB</dt>
            <dd className="num">{w.balance === null ? "–" : w.balance.toFixed(4)}</dd>
          </div>
          <div>
            <dt>{t("Value", "估值")}</dt>
            <dd className="num">{w.balance !== null && usd ? money(w.balance, usd) : "–"}</dd>
          </div>
        </dl>
      )}
      {mine.length > 0 && (
        <section className="feed">
          <h2>{t("Launched in preview", "在预览版中发射")}</h2>
          <ul className="makers">
            {mine.map((c) => (
              <li key={c.id}>
                <Link href={hrefOf(c)}>
                  <CoinArt look={c.look} image={c.image} size={46} round />
                  <span className="row-name">
                    <b>{c.name}</b>
                    <span>{c.ticker}</span>
                  </span>
                  <span className="row-cap">
                    <b className="num">{money(capOf(c), usd)}</b>
                    <Change v={changeOf(c)} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {!mine.length &&
        (w.address ? (
          <Empty
            title={t("No coins yet", "还没有代币")}
            text={t("Coins you buy or launch will appear here.", "你买入或发射的代币会显示在这里。")}
            href="/app"
            cta={t("Explore coins", "发现代币")}
          />
        ) : (
          <Empty
            title={t("Connect your wallet", "连接钱包")}
            text={t(
              "AURIO only reads your address and cannot move funds.",
              "AURIO 仅读取你的地址，无法动用任何资产。",
            )}
            cta={t("Connect", "连接钱包")}
            onClick={() => w.setOpen(true)}
          />
        ))}
    </>
  );
}
