"use client";
import { useLang } from "@/lib/i18n";
import { Chips, Option, type OptionProps } from "./Option";

export function TakeoverOption({ setup, update, ...panel }: OptionProps) {
  const { t } = useLang();
  return (
    <Option
      id="takeover"
      icon="people"
      title={t("Community takeover", "社区接管")}
      text={t(
        "Holders can take over fee management if you become inactive.",
        "如果你长期没有操作，持币者可以接管手续费管理。",
      )}
      value={t(`${setup.takeover.days} days`, `${setup.takeover.days} 天`)}
      on={setup.takeover.on}
      onToggle={(on) => update({ takeover: { ...setup.takeover, on } })}
      {...panel}
    >
      <Chips
        label={t("Inactive for", "无操作时长")}
        value={setup.takeover.days}
        onPick={(v) => update({ takeover: { ...setup.takeover, days: v } })}
        items={[14, 30, 60].map((d) => [d, t(`${d} days`, `${d} 天`)] as const)}
      />
      <p className="hint">
        {t(
          `After ${setup.takeover.days} days without activity, holders can vote on who manages the fees. Planned for after launch.`,
          `连续 ${setup.takeover.days} 天无操作后，持币者可以投票决定由谁管理手续费。计划在上线后推出。`,
        )}
      </p>
    </Option>
  );
}
