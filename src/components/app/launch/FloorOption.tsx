"use client";
import { Switch } from "@/components/ui";
import { bnb } from "@/lib/curve";
import { useLang } from "@/lib/i18n";
import { floorTotal, type Setup } from "@/lib/launch";
import { FloorEditor } from "../FloorEditor";
import { Option, type OptionProps } from "./Option";

export function FloorOption({ setup, update, ...panel }: OptionProps) {
  const { t } = useLang();
  const { floor } = setup;
  const change = (next: Partial<Setup["floor"]>) => update({ floor: { ...floor, ...next } });
  return (
    <Option
      id="floor"
      icon="floor"
      title={t("Floor", "托底")}
      text={t("Buy orders below the current price.", "低于当前价格的买单。")}
      value={`${bnb(floorTotal(setup))} BNB`}
      on={floor.on}
      onToggle={(on) => change({ on })}
      {...panel}
    >
      <FloorEditor levels={floor.levels} onChange={(levels) => change({ levels })} />
      <div className="flip" onClick={() => change({ open: !floor.open })}>
        <span>
          <b>{t("Allow others to add BNB", "允许他人添加 BNB")}</b>
          {t("Unused BNB can be withdrawn by its owner.", "未使用的 BNB 可由添加者取回。")}
        </span>
        <Switch
          on={floor.open}
          onChange={(v) => change({ open: v })}
          label={t("Allow others to add BNB", "允许他人添加 BNB")}
        />
      </div>
      <p className="hint">
        {t(
          "An order becomes active once the price has held above it. You can move or cancel it at any time. A sharp drop can pass an order before it fills, and a large sell can exceed the Floor.",
          "价格在买单价位之上站稳后，买单才会生效。你可以随时移动或取消。急跌时价格可能在成交前越过买单，大额卖出也可能超过托底资金。",
        )}
      </p>
    </Option>
  );
}
