"use client";
import Link from "next/link";
import { useLang } from "@/lib/i18n";
import { COMPANY, EMAIL, WaitlistBar, WaitlistFoot } from "./Frame";

/** aurio.sh/privacy: what the waitlist keeps, in plain words. Has to match src/lib/waitlist-store.ts. */
export function Privacy() {
  const { t, lang } = useLang();
  const mail = (
    <a href={`mailto:${EMAIL}`} className="wl-doc-mail">
      {EMAIL}
    </a>
  );
  const parts: [title: string, body: React.ReactNode][] = [
    [
      t("What we collect", "我们收集的信息"),
      <>
        <p>
          {t(
            "The email address you enter, and the time you added it.",
            "你填写的邮箱地址，以及你提交的时间。",
          )}
        </p>
        <p>
          {t(
            "To stop spam, a one-way hash of your IP address and the time of each try. It is only used to allow 5 tries per 10 minutes, and entries older than 10 minutes are deleted the next time the form is used. Your IP address itself is not stored.",
            "为防止垃圾提交，我们会记录你的 IP 地址的单向哈希值和每次提交的时间。它仅用于限制每 10 分钟最多提交 5 次，超过 10 分钟的记录会在下次有人使用表单时删除。你的 IP 地址本身不会被保存。",
          )}
        </p>
        <p>
          {t(
            "Nothing else: no name, no wallet address.",
            "除此之外不收集任何信息：没有姓名，也没有钱包地址。",
          )}
        </p>
      </>,
    ],
    [
      t("Why", "用途"),
      <p key="why">
        {t(
          "Only to send you updates about AURIO. We don't sell your email or use it for anything else.",
          "仅用于向你发送 AURIO 的最新动态。我们不会出售你的邮箱，也不会将其用于其他用途。",
        )}
      </p>,
    ],
    [
      t("Where it is kept", "存储位置"),
      <p key="where">
        {t(
          "In AURIO's database, hosted by Neon through Vercel.",
          "保存在 AURIO 的数据库中，该数据库由 Neon 通过 Vercel 托管。",
        )}
      </p>,
    ],
    [
      t("Cookies and tracking", "Cookie 与跟踪"),
      <p key="cookies">
        {t(
          "This site sets no tracking cookies and runs no analytics. Your language choice is saved in your own browser only.",
          "本网站不设置跟踪 Cookie，也不使用任何数据分析工具。你选择的语言只保存在你自己的浏览器中。",
        )}
      </p>,
    ],
    [
      t("Removing your email", "删除你的邮箱"),
      <p key="remove">
        {t("Email ", "发送邮件至 ")}
        {mail}
        {t(" and we will delete your address from the list.", "，我们会将你的邮箱从名单中删除。")}
      </p>,
    ],
    [
      t("Who we are and contact", "运营方与联系方式"),
      <p key="contact">
        {t(
          `AURIO is operated by ${COMPANY}, a Wyoming limited liability company. `,
          `AURIO 由 ${COMPANY}（美国怀俄明州有限责任公司）运营。`,
        )}
        {t("Questions about this policy: ", "如对本政策有任何疑问，请联系 ")}
        {mail}
        {t(".", "。")}
      </p>,
    ],
  ];

  return (
    <div className="wl wl-page" data-lang={lang}>
      <WaitlistBar />
      <main className="wl-wrap wl-doc">
        <h1>{t("Privacy policy", "隐私政策")}</h1>
        <p className="wl-doc-lead">
          {t(
            "This policy covers the AURIO waitlist on aurio.sh. We keep as little as we can.",
            "本政策适用于 aurio.sh 上的 AURIO 等候名单。我们只保留尽可能少的信息。",
          )}
        </p>
        {parts.map(([title, body]) => (
          <section key={title}>
            <h2>{title}</h2>
            {body}
          </section>
        ))}
        <p className="wl-doc-date">{t("Last updated: 17 December 2026", "最后更新：2026 年 12 月 17 日")}</p>
        <Link href="/" className="wl-doc-back">
          {t("Back to the home page", "返回首页")}
        </Link>
      </main>
      <WaitlistFoot />
    </div>
  );
}
