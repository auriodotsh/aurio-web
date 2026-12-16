"use client";
import { Mark } from "@/brand/Logo";
import { Btn } from "@/components/ui";
import { useLang } from "@/lib/i18n";
import type { Listed } from "@/lib/listed";

export function Change({ v }: { v: number }) {
  if (Math.abs(v) < 0.05) v = 0;
  return (
    <span className="num chg" data-up={v >= 0}>
      {v >= 0 ? "+" : "−"}
      {Math.abs(v).toFixed(1)}%
    </span>
  );
}
export function Age({ coin }: { coin: Pick<Listed, "mins"> }) {
  const { lang } = useLang();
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
  level = 2,
}: {
  title: string;
  text: string;
  href?: string;
  cta?: string;
  onClick?: () => void;
  /** the title's heading level, so headings stay in order on every page */
  level?: 1 | 2 | 3;
}) {
  const H = `h${level}` as const;
  return (
    <div className="empty">
      <Mark className="empty-mark" />
      <H className="empty-title">{title}</H>
      <p>{text}</p>
      <div className="empty-cta">
        {cta && (
          <Btn href={href} onClick={onClick}>
            {cta}
          </Btn>
        )}
      </div>
    </div>
  );
}
