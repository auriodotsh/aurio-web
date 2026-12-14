"use client";
import { money, useBnb } from "@/lib/bnb-price";
import { useLang } from "@/lib/i18n";
import { short, useWallet } from "@/lib/wallet";
import { Empty } from "./bits";

export function Portfolio() {
  const { t } = useLang();
  const w = useWallet();
  const usd = useBnb();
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
      {w.address ? (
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
      )}
    </>
  );
}
