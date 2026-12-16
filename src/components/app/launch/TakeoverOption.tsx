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
        "In development. Holders take over fee management if you become inactive.",
        "开发中。如果你长期没有操作，持币者可以接管手续费管理。",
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
          `After ${setup.takeover.days} days without activity, holders could vote on who manages the fees. In development: it isn't in AURIO's contracts yet, so choosing it changes nothing at launch.`,
          `连续 ${setup.takeover.days} 天无操作后，持币者可以投票决定由谁管理手续费。开发中：AURIO 的合约尚未包含此功能，因此现在选择不会对发射产生任何影响。`,
        )}
      </p>
    </Option>
  );
}
