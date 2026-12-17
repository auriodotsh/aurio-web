"use client";
import Link from "next/link";
import { Mark, Wordmark } from "@/brand/Logo";
import { flapName } from "@/lib/flap";
import { LangSwitch, useLang } from "@/lib/i18n";
import { GITHUB_URL, X_HANDLE, X_URL } from "@/lib/links";

export const EMAIL = "team@aurio.sh";
export const COMPANY = "TradeAscend LLC";

export function XGlyph({ className = "wl-xg" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function MailGlyph({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
      <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
    </svg>
  );
}

function GitHubMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="currentColor" aria-hidden="true">
      <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
    </svg>
  );
}

/** The top bar of the waitlist pages: the lockup, the contact email, X, GitHub and the language switch. */
export function WaitlistBar() {
  const { t } = useLang();
  return (
    <header className="wl-bar">
      <Link href="/" className="wl-brand" aria-label={t("AURIO home page", "AURIO 首页")}>
        <Mark className="wl-mark" spin />
        <Wordmark className="wl-word" />
      </Link>
      <div className="wl-bar-end">
        <a
          className="wl-icon wl-mail"
          href={`mailto:${EMAIL}`}
          aria-label={t(`Email AURIO: ${EMAIL}`, `联系 AURIO：${EMAIL}`)}
        >
          <MailGlyph className="wl-icon-mail" />
          <span className="wl-mail-text">{EMAIL}</span>
        </a>
        <a
          className="wl-icon"
          href={X_URL}
          target="_blank"
          rel="noopener"
          aria-label={t("AURIO on X", "AURIO 的 X 账号")}
        >
          <XGlyph className="wl-icon-x" />
        </a>
        <a
          className="wl-icon"
          href={GITHUB_URL}
          target="_blank"
          rel="noopener"
          aria-label={t("AURIO on GitHub", "AURIO 的 GitHub")}
        >
          <GitHubMark className="wl-icon-gh" />
        </a>
        <LangSwitch />
      </div>
    </header>
  );
}

/** The footer of the waitlist pages. */
export function WaitlistFoot() {
  const { t } = useLang();
  return (
    <footer className="wl-foot">
      <div className="wl-wrap wl-foot-in">
        <div className="wl-foot-brand">
          <Wordmark className="wl-foot-word" />
          <p>{`${flapName(t)}${t(".", "。")}`}</p>
        </div>
        <nav className="wl-foot-links" aria-label={t("Contact", "联系方式")}>
          <a className="wl-foot-x" href={X_URL} target="_blank" rel="noopener">
            <XGlyph />@{X_HANDLE}
          </a>
          <a href={GITHUB_URL} target="_blank" rel="noopener">
            GitHub
          </a>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <Link href="/privacy">{t("Privacy", "隐私政策")}</Link>
        </nav>
        <p className="wl-copy">
          {t(
            `© 2026 AURIO. AURIO is operated by ${COMPANY}, a Wyoming limited liability company.`,
            `© 2026 AURIO。AURIO 由 ${COMPANY}（美国怀俄明州有限责任公司）运营。`,
          )}
        </p>
      </div>
    </footer>
  );
}
