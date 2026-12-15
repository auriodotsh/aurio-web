"use client";
import { Icon } from "@/components/ui";
import { useLang } from "@/lib/i18n";

/** the rules every coin launches under */
export function FairRules() {
  const { t } = useLang();
  return (
    <section className="fairbox">
      <h2>
        <Icon name="lock" />
        {t("Fair launch rules", "公平发射规则")}
      </h2>
      <ul>
        <li>
          <b>{t("First block", "首个区块")}</b>
          <span>{t("Only you can buy.", "仅你可以买入。")}</span>
        </li>
        <li>
          <b className="num">2%</b>
          <span>
            {t(
              "Maximum share of the supply per wallet until graduation.",
              "毕业前，每个钱包最多持有总量的 2%。",
            )}
          </span>
        </li>
        <li>
          <b className="num">0.2 BNB</b>
          <span>
            {t(
              "Fee to reuse your ticker on day one, then 0.1 BNB for the rest of the week.",
              "首日重复使用你的代币符号的费用，之后一周内为 0.1 BNB。",
            )}
          </span>
        </li>
      </ul>
    </section>
  );
}
