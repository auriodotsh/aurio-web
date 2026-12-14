"use client";
import { Mark } from "@/brand/Logo";
import { Btn } from "@/components/ui";
import { useLang } from "@/lib/i18n";

export default function NotFound() {
  const { t } = useLang();
  return (
    <main className="lost">
      <Mark className="lost-mark" />
      <h1>{t("Page not found", "页面不存在")}</h1>
      <p>{t("The link may be outdated or incorrect.", "链接可能已失效或有误。")}</p>
      <Btn href="/app" size="l">
        {t("Open app", "打开应用")}
      </Btn>
    </main>
  );
}
