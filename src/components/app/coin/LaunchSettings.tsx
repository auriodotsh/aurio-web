"use client";
import { Icon } from "@/components/ui";
import { useLang } from "@/lib/i18n";
import { type Setup, sellTax } from "@/lib/launch";

export function LaunchSettings({
  setup,
  graduated,
  makerEmpty,
}: {
  setup: Setup;
  graduated: boolean;
  makerEmpty: boolean;
}) {
  const { t } = useLang();
  const { first, badge, toll, takeover, maker } = setup;
  const rows: { icon: string; name: string; value: string }[] = [];
  if (maker.on && makerEmpty)
    rows.push({
      icon: "maker",
      name: t("Market maker", "做市商"),
      value: t("Funded by fees", "由手续费注入资金"),
    });
  rows.push({
    icon: "first",
    name: t("Creator's first buy", "创建者首笔买入"),
    value: !first
      ? t("None", "无")
      : badge.on
        ? t(`${first}%, locked ${badge.months} months`, `${first}%，锁定 ${badge.months} 个月`)
        : `${first}%`,
  });
  if (toll.on)
    rows.push({
      icon: "gate",
      name: t("Exit Toll", "离场费"),
      value: graduated
        ? t(`${sellTax(setup)}% sell fee`, `卖出费率 ${sellTax(setup)}%`)
        : t(`${sellTax(setup)}% sell fee after graduation`, `毕业后卖出费率 ${sellTax(setup)}%`),
    });
  if (takeover.on)
    rows.push({
      icon: "people",
      name: t("Takeover", "社区接管"),
      value: t(`After ${takeover.days} days without activity`, `创建者连续 ${takeover.days} 天无操作后`),
    });
  rows.push({
    icon: "lock",
    name: t("Wallet limit", "持仓上限"),
    value: graduated ? t("Lifted at graduation", "毕业后已解除") : "2%",
  });
  return (
    <section className="split howset">
      <h2>{t("Launch settings", "发射设置")}</h2>
      <dl>
        {rows.map((row) => (
          <div key={row.icon}>
            <dt>
              <Icon name={row.icon} />
              {row.name}
            </dt>
            <dd className="num">{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
