"use client";
import { useState } from "react";
import { Mark, Wordmark } from "@/brand/Logo";
import { Icon } from "@/components/ui";
import { flapName } from "@/lib/flap";
import { LangSwitch, useLang } from "@/lib/i18n";
import { GITHUB_URL, X_HANDLE, X_URL } from "@/lib/links";
import { WaitlistForm } from "./WaitlistForm";

const EMAIL = "team@aurio.sh";

function XGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="wl-xg" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

/** aurio.sh while AURIO collects a waitlist: one page, in English and Chinese. */
export function Waitlist() {
  const { t, lang } = useLang();
  const [joined, setJoined] = useState(false);
  const join = () => setJoined(true);
  const built = `${flapName(t)}${t(".", "。")}`;

  const features: [icon: string, title: string, text: string, fine?: string][] = [
    [
      "first",
      t("A fair start for every coin", "每个代币都公平起步"),
      t(
        "Every coin launches under the same rules. The first block is reserved for the creator. After that, each wallet is limited to 2% of the supply until the coin graduates.",
        "所有代币都按同一套规则发射。首个区块仅限创建者，此后直到代币毕业，每个钱包最多获得总量的 2%。",
      ),
    ],
    [
      "maker",
      t("Its own market maker", "专属做市商"),
      t(
        "After launch, each coin can have its own market maker. The AURIO team runs it within limits set by the contracts, and no one can withdraw its funds.",
        "发射后，每个代币都可以配备自己的做市商。它由 AURIO 团队在合约设定的限制内运行，任何人都无法提取其中的资金。",
      ),
    ],
    [
      "people",
      t("Holders share the fees", "持币者共享手续费"),
      t(
        "Each coin has its own fee. At launch the creator sets how it is split, and part of it can go to the coin's holders. The split can't be changed later.",
        "每个代币都有自己的手续费。创建者在发射时设定分配方式，其中一部分可以分给持币者。分配比例之后不可更改。",
      ),
    ],
    [
      "lock",
      t("Contracts that can't be changed", "不可更改的合约"),
      t(
        "AURIO's contracts can't be upgraded or changed after deploy, so a coin keeps the rules it launched with. They are owned by a multisig, not a single key, and have an emergency pause.",
        "AURIO 的合约部署后不可升级或更改，代币始终沿用发射时的规则。合约由多签钱包而非单一私钥控制，并设有紧急暂停机制。",
      ),
      t("The contracts have not been audited yet.", "合约尚未经过审计。"),
    ],
  ];

  return (
    <div className="wl" data-lang={lang}>
      <header className="wl-bar">
        <div className="wl-brand">
          <Mark className="wl-mark" />
          <Wordmark className="wl-word" />
          <span className="wl-status">{t("Launching soon", "即将上线")}</span>
        </div>
        <LangSwitch />
      </header>

      <main>
        <section className="wl-hero">
          <div className="wl-art" aria-hidden="true">
            <i className="wl-sun" />
          </div>
          <div className="wl-hero-in">
            <h1>
              {(lang === "zh" ? ["不止于发射。"] : ["More than", "a launch."]).map((l) => (
                <span key={l}>{l} </span>
              ))}
            </h1>
            <p className="wl-also" lang={lang === "zh" ? "en" : "zh-CN"}>
              {t("不止于发射。", "More than a launch.")}
            </p>
            <p className="wl-lead">
              {t(
                "All-in-one launch infrastructure on BNB\u00a0Chain.",
                "BNB\u00a0Chain 上的一站式发射基础设施。",
              )}{" "}
              <span className="wl-built">{built}</span>
            </p>
            <WaitlistForm joined={joined} onJoined={join} />
            <span className="wl-status wl-status-m">{t("Launching soon", "即将上线")}</span>
          </div>
        </section>

        <section className="wl-feat" aria-labelledby="wl-feat-h">
          <div className="wl-wrap">
            <h2 id="wl-feat-h">{t("Everything a launch needs", "发射所需，一应俱全")}</h2>
            <ul className="wl-grid">
              {features.map(([icon, title, text, fine]) => (
                <li key={icon}>
                  <Icon name={icon} className="wl-ic" />
                  <h3>{title}</h3>
                  <p>{text}</p>
                  {fine && <p className="wl-fine">{fine}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="wl-end" aria-labelledby="wl-end-h">
          <div className="wl-wrap wl-end-in">
            <h2 id="wl-end-h">{t("Join the waitlist", "加入等候名单")}</h2>
            <p className="wl-end-lead">
              {t("We'll email you when AURIO launches.", "AURIO 上线时，我们会发邮件通知你。")}
            </p>
            <WaitlistForm joined={joined} onJoined={join} dark />
            <a className="wl-follow" href={X_URL} target="_blank" rel="noopener">
              <XGlyph />
              {t(`Follow @${X_HANDLE} on X`, `在 X 关注 @${X_HANDLE}`)}
            </a>
          </div>
        </section>
      </main>

      <footer className="wl-foot">
        <div className="wl-wrap wl-foot-in">
          <div className="wl-foot-brand">
            <Wordmark className="wl-foot-word" />
            <p>{built}</p>
          </div>
          <nav className="wl-foot-links" aria-label={t("Contact", "联系方式")}>
            <a className="wl-foot-x" href={X_URL} target="_blank" rel="noopener">
              <XGlyph />@{X_HANDLE}
            </a>
            <a href={GITHUB_URL} target="_blank" rel="noopener">
              GitHub
            </a>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </nav>
          <section className="wl-privacy" id="privacy" aria-labelledby="wl-privacy-h">
            <h2 id="wl-privacy-h">{t("Privacy", "隐私说明")}</h2>
            <p>
              {t(
                "We only collect the email you enter and when you joined, to tell you when AURIO launches. No tracking cookies and no analytics. To stop spam, a one-way hash of your IP address is kept for 10 minutes. To be removed from the list, email ",
                "我们只收集你填写的邮箱和加入时间，仅用于在 AURIO 上线时通知你。不使用跟踪 Cookie，也不做数据分析。为防止垃圾提交，你的 IP 地址的单向哈希值会保留 10 分钟。如需从名单中删除，请发邮件至 ",
              )}
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              {t(".", "。")}
            </p>
          </section>
          <p className="wl-copy">© 2026 AURIO</p>
        </div>
      </footer>
    </div>
  );
}
