type T = (en: string, zh: string) => string;

/** AURIO Points, as the index counts them */
export const SEASON_DAYS = 28;
export const SEASON_CAP = 50_000;

export const earnings = (t: T) => [
  {
    points: "250",
    what: t("For every 1 BNB you trade", "每交易 1 BNB"),
    who: t("Traders", "交易者"),
  },
  {
    points: "2,000",
    what: t("When your coin graduates", "你的代币毕业"),
    who: t("Creators", "创建者"),
  },
  {
    points: "3,000",
    what: t(
      "At 1,000 holders, plus 500 at 100 and 1,500 at 500",
      "持币人数达到 1,000，另在达到 100 和 500 时分别得 500 和 1,500",
    ),
    who: t("Creators", "创建者"),
  },
  {
    points: "1,000",
    what: t("For a week of steady trading", "保持一周稳定交易"),
    who: t("Creators", "创建者"),
  },
];
