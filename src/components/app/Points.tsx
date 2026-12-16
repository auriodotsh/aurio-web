"use client";
import Link from "next/link";
import { useLang } from "@/lib/i18n";
import { SEASON_CAP, earnings } from "@/lib/points";
import { Empty } from "./bits";

export function Points() {
  const { t } = useLang();
  const how = [
    [
      t("Seasons", "赛季"),
      t(
        "A season lasts four weeks. Then everyone starts again from zero.",
        "每个赛季为期四周，结束后所有人从零开始。",
      ),
    ],
    [
      t("Paid in $AURIO", "以 $AURIO 发放"),
      t(
        "Points are paid in $AURIO bought only with AURIO's own 0.25% from coins that failed, never from a coin's fees. After a season it is shared by points and claimed on-chain. Points earned before $AURIO exists are kept.",
        "积分以 $AURIO 发放，这些 $AURIO 只用 AURIO 自己从失败代币收取的 0.25% 买入，绝不来自任何代币的手续费。每个赛季结束后按积分分配，并在链上领取。$AURIO 发行前获得的积分会保留。",
      ),
    ],
    [
      t("Callers", "推广者"),
      t(
        "Share your link to a coin. A buy made through it gives you a quarter of the points the buyer earned.",
        "分享代币时使用你的专属推广链接。通过该链接完成的买入，你可获得买家所得积分的四分之一。",
      ),
    ],
    [
      t("What doesn't count", "不计积分的交易"),
      t(
        "Creators trading their own coin, coins sold, bought back or sent away within 10 minutes, selling coins the wallet didn't buy, and two wallets passing the same trade back and forth.",
        "创建者交易自己的代币；10 分钟内卖出、买回或转出的代币；卖出并非该钱包自己买入的代币；以及两个钱包之间来回对倒同一笔交易。",
      ),
    ],
    [
      t("Discretionary", "由团队决定"),
      t(
        "Points are run at the AURIO team's discretion: the team decides each season's list. Each full list is published a day before claims open, so anyone can check it. Points may turn out to be worth nothing.",
        "积分由 AURIO 团队自行决定，每个赛季的名单由团队确定。完整名单会在开放领取前一天公布，任何人都可以核对。积分最终可能没有任何价值。",
      ),
    ],
  ];
  return (
    <>
      <section className="sunhead">
        <div className="sunhead-sun" aria-hidden="true" />
        <svg viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 60C220 34 380 108 620 96S1010 40 1200 70V200H0Z" fill="#5c0119" />
          <path d="M0 118C200 100 360 150 600 146S980 92 1200 120V200H0Z" fill="#3f0011" />
        </svg>
        <div>
          <h1>{t("Points", "积分")}</h1>
          <p>
            {t(
              "AURIO's own program, run at the team's discretion. Earned by trading, by bringing trades through your link and by launching coins that last. Paid in $AURIO, which doesn't exist yet.",
              "AURIO 自己的积分计划，由团队自行决定。通过交易、通过你的链接带来交易，以及发射能长期存续的代币来获得。以 $AURIO 发放，而 $AURIO 尚未发行。",
            )}
          </p>
        </div>
      </section>
      <div className="burn-cols">
        <div className="burn-list">
          <h2>{t("This season", "本赛季")}</h2>
          <Empty
            level={3}
            title={t("No points yet", "暂无积分")}
            text={t(
              "Season 1 starts with the first coin. Points and ranks will be listed here.",
              "第一赛季将随首个代币发射开始，积分与排名会显示在这里。",
            )}
          />
          <Earnings />
        </div>
        <section className="burn-how">
          <h2>{t("How it works", "运作方式")}</h2>
          <ol>
            {how.map(([a, b]) => (
              <li key={a}>
                <b>{a}</b>
                <p>{b}</p>
              </li>
            ))}
          </ol>
          <p>
            <Link href="/app/docs#points" className="more">
              {t("All the rules", "查看完整规则")}
            </Link>
          </p>
        </section>
      </div>
    </>
  );
}

export function Earnings() {
  const { t } = useLang();
  return (
    <section className="earn">
      <h2>{t("How to earn", "如何获得积分")}</h2>
      <dl>
        {earnings(t).map((e) => (
          <div key={e.what}>
            <dt>
              {e.what} <span>{e.who}</span>
            </dt>
            <dd className="num">{e.points}</dd>
          </div>
        ))}
      </dl>
      <p className="note">
        {t(
          `At most ${SEASON_CAP.toLocaleString("en")} points per wallet each season. A creator gets at most half of the points other people earned on the coin.`,
          `每个钱包每赛季最多 ${SEASON_CAP.toLocaleString("en")} 积分。创建者最多获得其他人在该代币上所得积分的一半。`,
        )}
      </p>
    </section>
  );
}
