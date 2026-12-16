"use client";
import { useLang } from "@/lib/i18n";
import { Empty } from "../bits";

export function CoinPage() {
  const { t } = useLang();
  return (
    <Empty
      level={1}
      title={t("Coin not found", "未找到该代币")}
      text={t("There is no AURIO coin at this address.", "该地址没有 AURIO 代币。")}
      href="/app"
      cta={t("View all coins", "查看所有代币")}
    />
  );
}
