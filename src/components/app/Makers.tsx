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
          <p>
            {t(
              "Team-run market makers, one per coin. Balances and recent trades.",
              "由团队运行的做市商，每个代币一个。余额与近期成交。",
            )}
          </p>
        </div>
      </div>
      <Empty
        title={t("No active Makers", "没有运行中的 Maker")}
        text={t(
          "A Maker becomes active when a coin launches with BNB in it.",
          "代币发射时向 Maker 存入 BNB 后，Maker 即开始运行。",
        )}
        href="/app/launch"
        cta={t("Launch a coin", "发射代币")}
      />
    </>
  );
}
