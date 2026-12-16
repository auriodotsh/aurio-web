"use client";
import { Mark } from "@/brand/Logo";
import { Btn } from "@/components/ui";
import { LangSwitch, useLang } from "@/lib/i18n";

/** the 404 page */
export function Lost() {
  const { t } = useLang();
  return (
    <main className="lost">
      <Mark className="lost-mark" />
      <h1>{t("Page not found", "页面不存在")}</h1>
      <p>
        {t(
          "This page doesn't exist. The link may be old or mistyped. AURIO's only domain is aurio.sh.",
          "该页面不存在，链接可能已失效或有误。AURIO 唯一的域名是 aurio.sh。",
        )}
      </p>
      <div className="lost-cta">
        <Btn href="/" size="l">
          {t("Home page", "返回首页")}
        </Btn>
        <Btn href="/docs" size="l" kind="ghost">
          {t("Read the docs", "查看文档")}
        </Btn>
      </div>
      <div className="lost-lang">
        <LangSwitch />
      </div>
    </main>
  );
}
