"use client";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Mark, Wordmark } from "@/brand/Logo";
import { NetBadge, NetNote } from "@/components/Net";
import { Btn, Icon } from "@/components/ui";
import { money, useBnb } from "@/lib/bnb-price";
import { LangSwitch, useLang } from "@/lib/i18n";
import { GITHUB_URL, X_URL } from "@/lib/links";
import { hrefOf, useListed } from "@/lib/listed";
import { WalletProvider, short, useWallet } from "@/lib/wallet";
import { lift } from "@/lib/wipe";
import { CoinArt } from "./CoinArt";

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <WalletProvider>
      <Frame>{children}</Frame>
    </WalletProvider>
  );
}

function useNav() {
  const { t } = useLang();
  return [
    { href: "/app", icon: "compass", label: t("Explore", "发现") },
    { href: "/app/launch", icon: "plus", label: t("Launch", "发币") },
    { href: "/app/portfolio", icon: "wallet", label: t("Portfolio", "资产") },
    { href: "/app/points", icon: "points", label: t("Points", "积分") },
    { href: "/app/burn", icon: "flame", label: t("Burn Wallet", "销毁钱包") },
    { href: "/app/maker", icon: "maker", label: "Maker" },
    { href: "/app/docs", icon: "book", label: t("Docs", "文档") },
  ];
}

function Frame({ children }: { children: React.ReactNode }) {
  const { t } = useLang();
  const coins = useListed();
  const usd = useBnb();
  const [slim, setSlim] = useState(false);
  const [find, setFind] = useState(false);
  const near = coins
    .filter((c) => c.stage === "climbing")
    .sort((a, b) => b.progress - a.progress)
    .slice(0, 4);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => lift(), []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setFind((v) => !v);
      }
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, []);

  return (
    <div className="app" data-slim={slim}>
      <aside className="side">
        <svg className="side-dunes" viewBox="0 0 300 260" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 110C60 70 110 84 160 104S250 150 300 112V260H0Z" fill="#6d0520" />
          <path d="M0 168C70 128 130 170 190 160S270 118 300 132V260H0Z" fill="#500118" />
          <path d="M0 214C90 214 150 176 300 190V260H0Z" fill="#3b0011" />
        </svg>
        <div className="side-top">
          <Link href="/" className="side-brand" aria-label={t("AURIO home page", "AURIO 首页")}>
            <Mark className="side-mark" spin />
            <Wordmark className="side-word" />
          </Link>
          <button
            type="button"
            className="fold"
            onClick={() => setSlim(!slim)}
            aria-label={slim ? t("Expand menu", "展开菜单") : t("Collapse menu", "收起菜单")}
          >
            <Icon name="fold" />
          </button>
        </div>
        <Suspense fallback={<Tabs path="" slim={slim} />}>
          <Here>{(path) => <Tabs path={path} slim={slim} />}</Here>
        </Suspense>
        {near.length > 0 && (
          <div className="near">
            <h2>{t("Near graduation", "即将毕业")}</h2>
            {near.map((c) => (
              <Link key={c.id} href={hrefOf(c)}>
                <CoinArt look={c.look} image={c.image} size={26} round />
                <span>{c.ticker}</span>
                <em className="num">{Math.round(c.progress * 100)}%</em>
              </Link>
            ))}
          </div>
        )}
        <p className="side-foot num">
          <span>
            {usd ? (
              <>
                BNB <b>${usd.toFixed(2)}</b>
              </>
            ) : (
              "BNB Chain"
            )}
          </span>
          <span>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener"
              aria-label={t("AURIO on GitHub", "AURIO 的 GitHub")}
            >
              GitHub
            </a>
            <a href={X_URL} target="_blank" rel="noopener" aria-label={t("AURIO on X", "AURIO 的 X 账号")}>
              X
            </a>
          </span>
        </p>
      </aside>

      <div className="panel" ref={panel}>
        <header className="bar">
          <Link href="/" className="bar-mark" aria-label={t("AURIO home page", "AURIO 首页")}>
            <Mark />
          </Link>
          <button
            type="button"
            className="search"
            aria-label={t("Search coins", "搜索代币")}
            onClick={() => setFind(true)}
          >
            <Icon name="search" />
            <span>{t("Search coins", "搜索代币")}</span>
            <kbd>⌘K</kbd>
          </button>
          <NetBadge />
          <div className="bar-end">
            <LangSwitch />
            <WalletButton />
          </div>
        </header>
        <main className="page">
          <NetNote />
          {children}
        </main>
        <Suspense fallback={null}>
          <Here>{(path) => <ToTop path={path} panel={panel} />}</Here>
        </Suspense>
      </div>

      <Suspense fallback={<Dock path="" />}>
        <Here>{(path) => <Dock path={path} />}</Here>
      </Suspense>
      {find && <Finder onClose={() => setFind(false)} />}
      <WalletSheet />
    </div>
  );
}

/** The address is only known per request on coin pages, so everything that needs it sits behind this. */
function Here({ children }: { children: (path: string) => React.ReactNode }) {
  const path = usePathname();
  return children(path.startsWith("/app/coin") ? path : path.replace(/\/$/, ""));
}
const isOn = (path: string, href: string) =>
  path === href || (href === "/app" && path.startsWith("/app/coin"));

function ToTop({ path, panel }: { path: string; panel: React.RefObject<HTMLDivElement | null> }) {
  useEffect(() => {
    panel.current?.scrollTo(0, 0);
    scrollTo(0, 0);
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [path, panel]);
  return null;
}

function Tabs({ path, slim }: { path: string; slim: boolean }) {
  const { t } = useLang();
  const nav = useNav();
  return (
    <nav aria-label={t("App", "应用")}>
      {nav.map((n) => {
        const on = isOn(path, n.href);
        return (
          <Link
            key={n.href}
            href={n.href}
            className="tab"
            aria-current={on ? "page" : undefined}
            title={slim ? n.label : undefined}
          >
            {on && (
              <motion.i
                layoutId="tab"
                className="tab-bg"
                initial={false}
                transition={{ type: "spring", stiffness: 420, damping: 38, mass: 0.9 }}
              />
            )}
            <Icon name={n.icon} />
            <span>{n.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function Dock({ path }: { path: string }) {
  const { t } = useLang();
  const nav = useNav();
  return (
    <nav className="dock" aria-label={t("App", "应用")}>
      {[nav[0], nav[2], nav[1], nav[3], nav[4]].map((n) => (
        <Link
          key={n.href}
          href={n.href}
          aria-label={n.label}
          aria-current={isOn(path, n.href) ? "page" : undefined}
          className={n.icon === "plus" ? "dock-plus" : ""}
        >
          <Icon name={n.icon} />
          <span>{n.icon === "flame" ? t("Burn", "销毁") : n.label}</span>
        </Link>
      ))}
    </nav>
  );
}

function WalletButton() {
  const { t } = useLang();
  const w = useWallet();
  return (
    <Btn size="s" onClick={() => w.setOpen(true)} className="wallet-btn">
      {w.address ? <span className="num">{short(w.address)}</span> : t("Connect", "连接钱包")}
    </Btn>
  );
}

function Sheet({
  onClose,
  children,
  label,
  className = "",
}: {
  onClose: () => void;
  children: React.ReactNode;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (!d.open) d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={`sheet ${className}`}
      aria-label={label}
      onCancel={(e) => (e.preventDefault(), onClose())}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div>{children}</div>
    </dialog>
  );
}

function WalletSheet() {
  const { t } = useLang();
  const w = useWallet();
  const [msg, setMsg] = useState("");
  if (!w.open) return null;
  const close = () => {
    setMsg("");
    w.setOpen(false);
  };
  return (
    <Sheet onClose={close} label={t("Wallet", "钱包")}>
      <div className="sheet-head">
        <h2>{w.address ? t("Your wallet", "你的钱包") : t("Connect a wallet", "连接钱包")}</h2>
        <button type="button" className="round" onClick={close} aria-label={t("Close", "关闭")}>
          <Icon name="close" />
        </button>
      </div>
      {w.address ? (
        <div className="wallet-on">
          <p className="num">{short(w.address)}</p>
          <p className="num">
            <b>{w.balance === null ? "–" : w.balance.toFixed(4)}</b> BNB
          </p>
          <Btn kind="ghost" onClick={() => (w.disconnect(), close())}>
            {t("Disconnect", "断开连接")}
          </Btn>
        </div>
      ) : (
        <>
          {w.found.length ? (
            <ul className="wallets">
              {w.found.map((f) => (
                <li key={f.info.uuid}>
                  <button
                    type="button"
                    onClick={async () =>
                      setMsg(
                        (await w.connect(f))
                          ? t("The wallet could not be connected. Try again.", "钱包连接失败，请重试。")
                          : "",
                      )
                    }
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={f.info.icon} alt="" width={36} height={36} />
                    {f.info.name}
                    <Icon name="chevron" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="wallet-none">
              {t(
                "No wallet detected. Open AURIO in your wallet's browser, or install its extension and reload the page.",
                "未检测到钱包。请在钱包内置浏览器中打开 AURIO，或安装钱包插件后刷新页面。",
              )}
            </p>
          )}
          {msg && (
            <p className="sheet-msg" role="alert">
              {msg}
            </p>
          )}
          <p className="sheet-note">
            {t(
              "AURIO reads your address and BNB balance, and may ask your wallet to switch to BNB Chain. Connecting never needs a signature.",
              "AURIO 会读取你的地址和 BNB 余额，并可能请求切换到 BNB Chain。连接钱包无需签名。",
            )}
          </p>
        </>
      )}
    </Sheet>
  );
}

function Finder({ onClose }: { onClose: () => void }) {
  const { t } = useLang();
  const nav = useNav();
  const router = useRouter();
  const usd = useBnb();
  const coins = useListed();
  const [q, setQ] = useState("");
  const [at, setAt] = useState(0);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const c = coins
      .filter((x) => !s || x.ticker.toLowerCase().includes(s) || x.name.toLowerCase().includes(s))
      .slice(0, 6);
    const p = nav.filter((x) => !s || x.label.toLowerCase().includes(s));
    return [
      ...c.map((x) => ({
        href: hrefOf(x),
        art: <CoinArt look={x.look} image={x.image} size={36} />,
        name: x.name,
        sub: x.ticker,
        end: money(x.cap, usd),
      })),
      ...p.map((x) => ({
        href: x.href,
        art: (
          <span className="find-ic">
            <Icon name={x.icon} />
          </span>
        ),
        name: x.label,
        sub: "",
        end: "",
      })),
    ];
  }, [q, coins, nav, usd]);
  const go = (href: string) => {
    onClose();
    router.push(href);
  };
  const cur = Math.min(at, list.length - 1);
  return (
    <Sheet onClose={onClose} label={t("Search", "搜索")} className="find">
      <label className="find-in">
        <Icon name="search" />
        <input
          autoFocus
          value={q}
          placeholder={t("Coin name or ticker", "代币名称或符号")}
          onChange={(e) => {
            setQ(e.target.value);
            setAt(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && list[cur]) go(list[cur].href);
            if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
            e.preventDefault();
            setAt(Math.max(0, Math.min(list.length - 1, cur + (e.key === "ArrowDown" ? 1 : -1))));
          }}
        />
      </label>
      <ul>
        {list.map((x, i) => (
          <li key={x.href}>
            <button
              type="button"
              data-on={i === cur}
              onPointerMove={() => setAt(i)}
              onClick={() => go(x.href)}
            >
              {x.art}
              <b>{x.name}</b>
              <span>{x.sub}</span>
              <em className="num">{x.end}</em>
            </button>
          </li>
        ))}
        {!list.length && <li className="find-none">{t("No results", "没有匹配结果")}</li>}
      </ul>
    </Sheet>
  );
}
