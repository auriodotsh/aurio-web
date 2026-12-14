"use client";
import { Mark } from "@/brand/Logo";
import { Btn } from "@/components/ui";
import { duration } from "@/lib/curve";
import { useLang } from "@/lib/i18n";
import { setExamples, type Coin } from "@/lib/store";
import type { Mode } from "@/lib/sim";

export function useModes(): Record<Mode, string> {
  const { t } = useLang();
  return {
    buying: t("Launch buying", "开盘买入"),
    catching: t("Buying back", "承接卖出"),
    refilling: t("Recovering BNB", "回收 BNB"),
    resting: t("Monitoring", "监测中"),
  };
}
export function Change({ v }: { v: number }) {
  if (Math.abs(v) < 0.05) v = 0;
  return (
    <span className="num chg" data-up={v >= 0}>
      {v >= 0 ? "+" : "−"}
      {Math.abs(v).toFixed(1)}%
    </span>
  );
}
export function Age({ coin }: { coin: Coin }) {
  const { lang } = useLang();
  if (coin.mine) return <>{lang === "zh" ? "刚刚" : "now"}</>;
  const m = coin.mins;
  const v = m < 60 ? `${m}m` : m < 1440 ? `${Math.round(m / 60)}h` : `${Math.round(m / 1440)}d`;
  return <>{lang === "zh" ? v.replace("m", " 分钟").replace("h", " 小时").replace("d", " 天") : v}</>;
}
export function Empty({
  title,
  text,
  href,
  cta,
  onClick,
  samples,
}: {
  title: string;
  text: string;
  href?: string;
  cta?: string;
  onClick?: () => void;
  /** adds a button that turns the sample coins on */
  samples?: boolean;
}) {
  const { t } = useLang();
  return (
    <div className="empty">
      <Mark className="empty-mark" />
      <h2>{title}</h2>
      <p>{text}</p>
      <div className="empty-cta">
        {cta && (
          <Btn href={href} onClick={onClick}>
            {cta}
          </Btn>
        )}
        {samples && (
          <Btn kind="ghost" onClick={() => setExamples(true)}>
            {t("Show sample data", "显示示例数据")}
          </Btn>
        )}
      </div>
    </div>
  );
}
export { duration };
