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
      t("Convert to $AURIO", "兑换 $AURIO"),
      t(
        "After a season, $AURIO bought with platform fees is shared by points and claimed on-chain. Points earned before $AURIO exists are kept.",
        "赛季结束后，用平台手续费买入的 $AURIO 按积分分配，并在链上领取。$AURIO 上线前获得的积分会保留。",
      ),
    ],
    [
      t("What doesn't count", "不计积分的交易"),
      t(
        "Creators trading their own coin, coins sold back within 10 minutes, and wallets passing coins to each other to sell.",
        "创建者交易自己的代币、10 分钟内买入又卖出，以及钱包之间互转代币后卖出。",
      ),
    ],
    [
      t("Open to check", "公开可查"),
      t(
        "Each season's full list is published a day before claims open.",
        "每个赛季的完整名单会在开放领取前一天公布。",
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
              "Earned by trading and by launching coins that last. They convert to $AURIO.",
              "通过交易和发射有生命力的代币获得，可兑换为 $AURIO。",
            )}
          </p>
        </div>
      </section>
      <div className="burn-cols">
        <div className="burn-list">
          <h2>{t("This season", "本赛季")}</h2>
          <Empty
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
