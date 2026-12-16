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
              "Most of the supply one wallet can buy until graduation. It is per wallet: someone with several wallets can get around it.",
              "毕业前单个钱包最多可买入的总量比例。该上限按钱包计算：拥有多个钱包的人可以绕过。",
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
