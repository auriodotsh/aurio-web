"use client";
import Link from "next/link";
import { Mark, Wordmark } from "@/brand/Logo";
import { NetBadge, NetNote } from "@/components/Net";
import { Btn } from "@/components/ui";
import { flapName } from "@/lib/flap";
import { LangSwitch, useLang } from "@/lib/i18n";
import { GITHUB_URL, X_URL } from "@/lib/links";

/** A page outside the app, such as aurio.sh/docs: the brand, the language switch and a way into the app. */
export function PublicFrame({ children }: { children: React.ReactNode }) {
  const { t } = useLang();
  return (
    <div className="pub">
      <header className="pub-bar">
        <Link href="/" className="pub-brand" aria-label={t("AURIO home page", "AURIO 首页")}>
          <Mark className="pub-mark" spin />
          <Wordmark className="pub-word" />
        </Link>
        <NetBadge />
        <div className="pub-end">
          <LangSwitch />
          <Btn href="/app" size="s">
            {t("Open app", "打开应用")}
          </Btn>
        </div>
      </header>
      <main className="pub-page">
        <NetNote />
        {children}
      </main>
      <footer className="pub-foot">
        <p>
          {flapName(t)}
          {t(
            ". Testnet phase. Contracts are not audited yet. Tokens can lose all of their value.",
            "。测试网阶段。合约尚未审计。代币价值可能归零。",
          )}
        </p>
        <nav aria-label={t("More", "更多")}>
          <Link href="/">{t("Home", "首页")}</Link>
          <Link href="/app">{t("App", "应用")}</Link>
          <Link href="/docs">{t("Docs", "文档")}</Link>
          <Link href="/risk">{t("Risks", "风险")}</Link>
          <a href={X_URL} target="_blank" rel="noopener">
            X
          </a>
          <a href={GITHUB_URL} target="_blank" rel="noopener">
            GitHub
          </a>
          <a href="mailto:team@aurio.sh">{t("Email", "邮箱")}</a>
        </nav>
      </footer>
    </div>
  );
}
