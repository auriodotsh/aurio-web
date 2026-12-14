"use client";
import { useLang } from "@/lib/i18n";
import { Empty } from "./bits";

export function Makers() {
  const { t } = useLang();
  return (
    <>
      <div className="title">
        <div>
          <h1>Maker</h1>
          <p>{t("Balances and recent trades of every Maker.", "所有 Maker 的余额与最新成交。")}</p>
        </div>
      </div>
      <Empty
        title={t("No active Makers", "没有运行中的 Maker")}
        text={t(
          "A Maker becomes active when a coin launches with BNB in it.",
          "发射时为 Maker 存入 BNB 后，它即开始运行。",
        )}
        href="/app/launch"
        cta={t("Launch a coin", "发射代币")}
      />
    </>
  );
}
