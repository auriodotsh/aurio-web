"use client";
import Link from "next/link";
import { useId, useRef, useState } from "react";
import { Btn } from "@/components/ui";
import { useLang } from "@/lib/i18n";
import { EMAIL_MAX, isEmail, normalizeEmail } from "@/lib/waitlist";

type Problem = "invalid" | "rate" | "closed" | "failed";

/** The email field and button. Both forms on the page share `joined`, so joining in one shows in both. */
export function WaitlistForm({
  joined,
  onJoined,
  dark = false,
}: {
  joined: boolean;
  onJoined: () => void;
  dark?: boolean;
}) {
  const { t } = useLang();
  const id = useId();
  const [problem, setProblem] = useState<Problem | null>(null);
  const [sending, setSending] = useState(false);
  const busy = useRef(false);

  const say: Record<Problem, string> = {
    invalid: t("Please enter a valid email address.", "请输入有效的邮箱地址。"),
    rate: t("Too many tries. Please wait a few minutes and try again.", "尝试次数过多，请几分钟后再试。"),
    closed: t("The waitlist opens in a moment. Please try again soon.", "等候名单即将开放，请稍后再试。"),
    failed: t("Something went wrong on our side. Please try again.", "我们这边出了点问题，请重试。"),
  };

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy.current) return;
    const data = new FormData(e.currentTarget);
    const email = normalizeEmail(data.get("email"));
    if (!isEmail(email)) return setProblem("invalid");
    busy.current = true;
    setSending(true);
    setProblem(null);
    try {
      const r = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, website: String(data.get("website") ?? "") }),
      });
      if (r.ok) onJoined();
      else
        setProblem(
          r.status === 400 ? "invalid" : r.status === 429 ? "rate" : r.status === 503 ? "closed" : "failed",
        );
    } catch {
      setProblem("failed");
    } finally {
      busy.current = false;
      setSending(false);
    }
  }

  if (joined)
    return (
      <p className={`wl-done ${dark ? "wl-done-dark" : ""}`} role="status">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
        {t(
          "You're on the list. We'll email you with AURIO updates.",
          "你已加入等候名单。我们会通过邮件向你发送 AURIO 的最新动态。",
        )}
      </p>
    );

  return (
    <form className={`wl-form ${dark ? "wl-form-dark" : ""}`} onSubmit={submit} noValidate>
      <div className="wl-row">
        <label htmlFor={`${id}-email`} className="wl-hide">
          {t("Email address", "邮箱地址")}
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="send"
          maxLength={EMAIL_MAX}
          placeholder={t("Your email address", "你的邮箱地址")}
          aria-invalid={problem === "invalid" || undefined}
          aria-describedby={`${id}-msg`}
          onInput={() => problem === "invalid" && setProblem(null)}
        />
        <div className="wl-hide" aria-hidden="true">
          <label htmlFor={`${id}-website`}>Website</label>
          <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>
        <Btn type="submit" size="l" kind={dark ? "light" : "wine"}>
          {sending ? t("Joining…", "提交中…") : t("Join the waitlist", "加入等候名单")}
        </Btn>
      </div>
      <p id={`${id}-msg`} className="wl-msg" role="status" aria-live="polite">
        {problem ? (
          <span className="wl-problem">{say[problem]}</span>
        ) : (
          <>
            {t("Only used for AURIO updates. ", "仅用于发送 AURIO 的最新动态。")}
            <Link href="/privacy">{t("Privacy", "隐私政策")}</Link>
          </>
        )}
      </p>
    </form>
  );
}
