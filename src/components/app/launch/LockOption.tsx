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
      text={t("Lock your first buy and show a project badge.", "锁定你的首笔买入并展示项目徽章。")}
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
          `Your ${percent(setup.first)} is locked for ${setup.badge.months} months and cannot be unlocked early.`,
          `你的 ${percent(setup.first)} 将锁定 ${setup.badge.months} 个月，无法提前解锁。`,
        )}
      </p>
    </Option>
  );
}
