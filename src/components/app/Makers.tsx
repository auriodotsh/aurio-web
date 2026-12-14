"use client";
import Link from "next/link";
import { useState } from "react";
import { Btn, PetalTank } from "@/components/ui";
import { bnb } from "@/lib/curve";
import { useLang } from "@/lib/i18n";
import { hrefOf, useCoins } from "@/lib/store";
import { Empty, useModes } from "./bits";
import { CoinArt } from "./CoinArt";

export function Makers() {
  const { t } = useLang();
  const { coins, ready } = useCoins();
  const modes = useModes();
  const [plug, setPlug] = useState("");
  const [msg, setMsg] = useState("");
  const list = coins.filter((c) => c.sim.budget > 0);
  const sum = (k: (c: (typeof list)[number]) => number) => list.reduce((a, c) => a + k(c), 0);
  const feed = list
    .flatMap((c) =>
      c.sim.marks
        .filter((m) => m.kind !== "dump" && m.kind !== "floor")
        .slice(-4)
        .map((m) => ({ c, m, ago: (c.sim.step - m.i) * (c.mine ? 0.42 : 0.84) })),
    )
    .sort((a, b) => a.ago - b.ago)
    .slice(0, 9);
  if (!ready)
    return (
      <div className="loading" aria-hidden="true">
        <i />
        <i />
      </div>
    );
  return (
    <>
      <div className="title">
        <div>
          <h1>Maker</h1>
          <p>{t("Balances and recent trades of every Maker.", "所有 Maker 的余额与最新成交。")}</p>
        </div>
      </div>
      {!list.length ? (
        <Empty
          title={t("No active Makers", "没有运行中的 Maker")}
          text={t(
            "A Maker becomes active when a coin launches with BNB in it.",
            "发射时为 Maker 存入 BNB 后，它即开始运行。",
          )}
          href="/app/launch"
          cta={t("Launch a coin", "发射代币")}
          samples
        />
      ) : (
        <div className="makers-grid">
          <section>
            <dl className="facts">
              <div>
                <dt>{t("Total balance", "总余额")}</dt>
                <dd className="num">
                  {bnb(sum((c) => c.sim.cash))} <small>BNB</small>
                </dd>
              </div>
              <div>
                <dt>{t("Total bought", "累计买入")}</dt>
                <dd className="num">
                  {bnb(sum((c) => c.sim.spent))} <small>BNB</small>
                </dd>
              </div>
              <div>
                <dt>{t("Active", "运行中")}</dt>
                <dd className="num">{list.length}</dd>
              </div>
            </dl>
            <ul className="makers">
              {[...list]
                .sort((a, b) => b.sim.budget - a.sim.budget)
                .map((c) => (
                  <li key={c.id}>
                    <Link href={hrefOf(c)}>
                      <CoinArt look={c.look} image={c.image} size={46} round />
                      <span className="row-name">
                        <b>{c.name}</b>
                        <span>{c.ticker}</span>
                      </span>
                      <span className="makers-mode" data-mode={c.sim.mode}>
                        {c.sim.cash < 0.004 ? t("No BNB left", "BNB 已用完") : modes[c.sim.mode]}
                      </span>
                      <span className="makers-cash num">
                        <b>{bnb(c.sim.cash)}</b> / {bnb(c.sim.budget)} BNB
                      </span>
                      <PetalTank level={c.sim.cash / c.sim.budget} className="mini-tank" />
                    </Link>
                  </li>
                ))}
            </ul>
          </section>
          <aside>
            <section className="feed feed-card">
              <h2>{t("Recent trades", "最新成交")}</h2>
              <ul>
                {feed.map(({ c, m, ago }) => (
                  <li key={`${c.id}${m.i}${m.kind}`} data-kind={m.kind}>
                    <i />
                    <span>
                      <strong>{c.ticker}</strong>{" "}
                      {
                        {
                          launch: t("bought", "买入"),
                          catch: t("bought back", "承接买入"),
                          refill: t("sold", "卖出"),
                          dump: "",
                          floor: "",
                        }[m.kind]
                      }
                    </span>
                    <b className="num">{bnb(m.bnb, 3)}</b>
                    <em className="num">
                      {Math.max(1, Math.round(ago))}
                      {t("s", " 秒")}
                    </em>
                  </li>
                ))}
              </ul>
            </section>
            <form
              className="plug"
              onSubmit={(e) => {
                e.preventDefault();
                setMsg(
                  /^0x[0-9a-fA-F]{40}$/.test(plug.trim())
                    ? t(
                        "This feature is not available yet. It is planned for after launch.",
                        "该功能尚未开放，计划在上线后推出。",
                      )
                    : t("Enter a valid BNB Chain address.", "请输入有效的 BNB Chain 地址。"),
                );
              }}
            >
              <h2>{t("Use Maker with an existing coin", "为已有代币接入 Maker")}</h2>
              <p>
                {t(
                  "Route an existing coin's tax to an AURIO Maker. In development.",
                  "将已有代币的交易税接入 AURIO Maker，功能开发中。",
                )}
              </p>
              <label className="field">
                <span>{t("Coin address", "代币合约地址")}</span>
                <input
                  value={plug}
                  onChange={(e) => {
                    setPlug(e.target.value);
                    setMsg("");
                  }}
                  placeholder="0x…"
                  spellCheck={false}
                />
              </label>
              <Btn type="submit" kind="ghost">
                {t("Check", "检查")}
              </Btn>
              {msg && (
                <p className="trade-note" role="status">
                  {msg}
                </p>
              )}
            </form>
          </aside>
        </div>
      )}
    </>
  );
}
