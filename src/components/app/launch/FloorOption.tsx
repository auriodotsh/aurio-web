"use client";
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
      <p className="hint">
        {t(
          "An order becomes active once the price has held above it, and never pays more than its price. You can move it or take back what isn't filled at any time. Anyone can place their own orders too. A sharp drop can pass an order before it fills, and a large sell can exceed the Floor.",
          "价格在买单价位之上站稳后，买单才会生效，成交价不会高于买单价。你可以随时移动买单或取回未成交部分。任何人也都可以挂自己的买单。急跌时价格可能在成交前越过买单，大额卖出也可能超过托底资金。",
        )}
      </p>
    </Option>
  );
}
