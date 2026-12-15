"use client";
import { useLang } from "@/lib/i18n";
import { percent } from "@/lib/launch";
import { Chips, Option, type OptionProps } from "./Option";

export function LockOption({ setup, update, ...panel }: OptionProps) {
  const { t } = useLang();
  return (
    <Option
      id="badge"
      icon="badge"
      title={t("Creator lock", "创建者锁仓")}
      text={t("Lock your first buy in Flap's Token Locker.", "将你的首笔买入锁入 Flap 的 Token Locker。")}
      value={t(`${setup.badge.months} months`, `${setup.badge.months} 个月`)}
      on={setup.badge.on}
      onToggle={(on) =>
        update({ badge: { ...setup.badge, on }, first: on && !setup.first ? 1 : setup.first })
      }
      {...panel}
    >
      <Chips
        label={t("Lock for", "锁定时长")}
        value={setup.badge.months}
        onPick={(v) => update({ badge: { ...setup.badge, months: v } })}
        items={[1, 3, 6, 12].map((m) => [m, t(`${m} mo`, `${m} 个月`)] as const)}
      />
      <p className="hint">
        {t(
          `Your ${percent(setup.first)} goes into Flap's Token Locker for ${setup.badge.months} months and can't be claimed back before then. The lock is a separate step after the launch.`,
          `你的 ${percent(setup.first)} 将存入 Flap 的 Token Locker，锁定 ${setup.badge.months} 个月，到期前无法取回。锁仓是发射后的单独一步。`,
        )}
      </p>
    </Option>
  );
}
