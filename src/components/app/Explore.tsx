"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Btn } from "@/components/ui";
import { money, useBnb } from "@/lib/bnb-price";
import { useLang } from "@/lib/i18n";
import { type Listed, type Stage, hrefOf, useListed } from "@/lib/listed";
import { Age, Change, Empty } from "./bits";
import { CoinArt } from "./CoinArt";
import { Spark } from "./Spark";

export function Explore() {
  const { t } = useLang();
  const coins = useListed();
  const usd = useBnb();
  const [tab, setTab] = useState<Stage>("new");
  const [pins, setPins] = useState<string[]>([]);
  // keep the three spotlight coins steady, so cards don't jump while you read
  useEffect(() => {
    const id = setTimeout(
      () =>
        setPins((p) =>
          p.length && p.every((x) => coins.some((c) => c.id === x))
            ? p
            : [...coins]
                .sort((a, b) => b.change - a.change)
                .slice(0, 3)
                .map((c) => c.id),
        ),
      0,
    );
    return () => clearTimeout(id);
  });
  const spot = pins.map((p) => coins.find((c) => c.id === p)).filter((c): c is Listed => !!c);
  const cols: { key: Stage; title: string; text: string }[] = [
    { key: "new", title: t("New", "新币"), text: t("Recently launched", "最近发射") },
    {
      key: "climbing",
      title: t("On the curve", "内盘"),
      text: t("Trading before graduation", "尚未毕业，内盘交易中"),
    },
    {
      key: "graduated",
      title: t("Graduated", "已毕业"),
      text: t("Trading on PancakeSwap", "已在 PancakeSwap 交易"),
    },
  ];
  return (
    <>
      <div className="title">
        <div>
          <h1>{t("Explore", "发现")}</h1>
          {coins.length > 0 && (
            <p className="num">
              {t(
                `${coins.length} coins, ${coins.filter((c) => c.stage === "graduated").length} graduated`,
                `${coins.length} 个代币，${coins.filter((c) => c.stage === "graduated").length} 个已毕业`,
              )}
            </p>
          )}
        </div>
        <Btn href="/app/launch">{t("Launch a coin", "发射代币")}</Btn>
      </div>
      {!coins.length ? (
        <Empty
          title={t("No coins yet", "还没有代币")}
          text={t("New coins will appear here.", "新发射的代币会显示在这里。")}
          href="/app/launch"
          cta={t("Launch a coin", "发射代币")}
        />
      ) : (
        <>
          <div className="spot">
            {spot.map((c) => {
              const ch = c.change;
              return (
                <Link key={c.id} href={hrefOf(c)} className="spot-card">
                  <div className="spot-top">
                    <CoinArt look={c.look} image={c.image} size={54} name={c.name} />
                    <div>
                      <b>{c.name}</b>
                      <span>{c.ticker}</span>
                    </div>
                    <div className="spot-cap">
                      <b className="num">{money(c.cap, usd)}</b>
                      <Change v={ch} />
                    </div>
                  </div>
                  <Spark data={c.line} up={ch >= 0} w={300} h={64} />
                  <div className="spot-foot num">
                    <span>
                      {c.stage === "graduated"
                        ? t("Graduated", "已毕业")
                        : t(
                            `${Math.round(c.progress * 100)}% to graduation`,
                            `毕业进度 ${Math.round(c.progress * 100)}%`,
                          )}
                    </span>
                    <em>
                      {t(
                        `${c.holders.toLocaleString("en-US")} holders`,
                        `${c.holders.toLocaleString("en-US")} 个持币地址`,
                      )}
                    </em>
                  </div>
                </Link>
              );
            })}
          </div>
          <div className="cols-tabs" role="group" aria-label={t("Stage", "阶段")}>
            {cols.map((c) => (
              <button key={c.key} type="button" aria-pressed={tab === c.key} onClick={() => setTab(c.key)}>
                {c.title}
              </button>
            ))}
          </div>
          <div className="cols">
            {cols.map((col) => (
              <section key={col.key} data-show={tab === col.key}>
                <header>
                  <h2>{col.title}</h2>
                  <p>{col.text}</p>
                </header>
                <ul>
                  {coins
                    .filter((c) => c.stage === col.key)
                    .map((c) => (
                      <li key={c.id}>
                        <Link href={hrefOf(c)} className="row">
                          <span className="row-art" style={{ "--p": c.progress } as React.CSSProperties}>
                            <CoinArt look={c.look} image={c.image} size={46} round name={c.name} />
                          </span>
                          <span className="row-name">
                            <b>{c.name}</b>
                            <span>
                              {c.ticker} · <Age coin={c} />
                              {c.badge && <> · {t("Project", "项目")}</>}
                            </span>
                          </span>
                          <span className="row-cap">
                            <b className="num">{money(c.cap, usd)}</b>
                            <Change v={c.change} />
                          </span>
                        </Link>
                      </li>
                    ))}
                  {!coins.some((c) => c.stage === col.key) && (
                    <li className="none">{t("No coins", "暂无代币")}</li>
                  )}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}
    </>
  );
}
