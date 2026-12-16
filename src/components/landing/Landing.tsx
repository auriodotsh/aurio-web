"use client";
import Lenis from "lenis";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Mark, Wordmark } from "@/brand/Logo";
import { NetBadge } from "@/components/Net";
import { Btn } from "@/components/ui";
import { LangSwitch, useLang } from "@/lib/i18n";
import { INTRO_HOLD, INTRO_LENGTH, INTRO_REVEAL, Intro } from "@/scene/intro";
import { wipe } from "@/lib/wipe";
import type { DuneScene } from "@/scene/dunes";
import { flapName } from "@/lib/flap";
import { LAUNCHES_OPEN, MAINNET } from "@/lib/launch-status";
import { GITHUB_URL, X_HANDLE, X_URL } from "@/lib/links";
import { Features } from "./Features";
import { How } from "./How";

/** the headline is on screen about two seconds after the first visit */
const INTRO_SPEED = 1.5;

/** The landscape needs WebGL 2. Checked on a spare canvas, so the opening knows before the 3D code has loaded. */
function hasWebGL() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

type Tone = "hero" | "dark" | "light";

export function Landing() {
  const { t, lang } = useLang();
  const router = useRouter();
  const sky = useRef<HTMLCanvasElement>(null);
  const cover = useRef<HTMLCanvasElement>(null);
  const hero = useRef<HTMLElement>(null);
  const close = useRef<HTMLElement>(null);
  const lenis = useRef<Lenis | null>(null);
  const replay = useRef<() => void>(() => {});
  const [bar, setBar] = useState<Tone>("hero");

  useEffect(() => {
    const root = document.documentElement;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let scene: DuneScene | null = null;
    let flat = false;
    let gone = false;
    const goFlat = () => {
      flat = true;
      root.dataset.flat = "1"; // no WebGL: the still picture is used instead
    };
    // the 3D code loads after the page, while the opening plays
    if (!hasWebGL()) goFlat();
    else
      import("@/scene/dunes")
        .then(({ DuneScene }) => {
          if (gone) return;
          try {
            scene = new DuneScene(sky.current!);
          } catch {
            return goFlat();
          }
          scene
            .warm()
            .then(() => sky.current && (sky.current.dataset.on = "1"))
            .catch(goFlat);
          page();
        })
        .catch(goFlat);

    history.scrollRestoration = "manual";
    const smooth = calm ? null : new Lenis({ lerp: 0.11, anchors: { offset: 0 } });
    lenis.current = smooth;

    // opening
    let intro: Intro | null = null;
    let clock = 0; // seconds into the opening; a slow frame never skips any of it
    let last = 0;
    let held = 0;
    let calmFrames = 0; // the page is still loading until a few frames in a row arrive on time
    let waited = 0;
    let shown = false;
    const reveal = () => {
      if (shown) return;
      shown = true;
      root.dataset.intro = "done";
      smooth?.start();
    };
    const finish = () => {
      intro = null;
      if (scene) scene.sun = scene.clear = 1;
      if (cover.current) cover.current.style.display = "none";
      try {
        sessionStorage.setItem("aurio-seen", "1");
      } catch {}
    };
    const begin = () => {
      scrollTo(0, 0);
      smooth?.scrollTo(0, { immediate: true, force: true });
      smooth?.stop();
      shown = false;
      root.dataset.intro = "play";
      cover.current!.style.display = "block";
      if (scene) scene.dive = scene.night = 0;
      scene?.resize();
      intro = new Intro(cover.current!, flat ? null : sky.current, () => scene);
      clock = held = 0;
      last = performance.now();
    };
    replay.current = begin;
    const skip = () => {
      if (!intro) return;
      if (clock < INTRO_HOLD) clock = INTRO_HOLD;
    };
    let seen = false;
    try {
      seen = sessionStorage.getItem("aurio-seen") === "1";
    } catch {}
    if (calm || seen || location.hash) {
      reveal();
      finish();
    } else begin();

    // scroll
    const page = () => {
      if (!hero.current || !close.current) return; // already leaving the page
      const y = scrollY;
      const vh = innerHeight;
      const heroH = hero.current.offsetHeight;
      const c = close.current.getBoundingClientRect();
      const inHero = y < heroH;
      const inClose = c.top < vh;
      if (scene) {
        scene.dive = inClose ? 0 : Math.min(1, y / (heroH - vh));
        scene.night = c.top < vh * 2.5 ? 1 : 0;
        if (!intro) scene.sun = inClose ? Math.min(1, Math.max(0, (vh - c.top) / (c.height * 0.82))) : 1;
        const on = inHero || inClose;
        if (on) scene.start();
        else scene.stop();
        sky.current!.style.visibility = on ? "visible" : "hidden";
      }
      root.style.setProperty("--hero", String(Math.min(1, y / (vh * 0.75))));
      const line = 44;
      const probe = document.getElementsByClassName("tone");
      let tone: Tone = y < (heroH - vh) * 0.7 ? "hero" : "dark";
      for (const el of probe) {
        const r = el.getBoundingClientRect();
        if (r.top <= line && r.bottom > line) tone = (el as HTMLElement).dataset.tone as Tone;
      }
      setBar(tone);
    };
    let raf = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      smooth?.raf(now);
      if (intro) {
        const gap = Math.max(0, (now - last) / 1000);
        const dt = Math.min(0.034, gap);
        last = now;
        if (calmFrames < 4 && waited < 0.4) {
          calmFrames = gap < 0.024 ? calmFrames + 1 : 0;
          waited += gap;
        } else clock += dt * INTRO_SPEED;
        if (clock > INTRO_HOLD && !flat && !scene?.ready && held < 5) {
          clock = INTRO_HOLD;
          held += dt;
        }
        intro.draw(clock);
        if (clock >= INTRO_REVEAL) reveal();
        if (clock >= INTRO_LENGTH) finish();
      }
    };
    raf = requestAnimationFrame(loop);
    page();

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "touch")
        scene?.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1, true);
    };
    const onSize = () => {
      scene?.resize();
      intro?.resize();
      page();
    };
    addEventListener("scroll", page, { passive: true });
    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("resize", onSize);
    addEventListener("pointerdown", skip);
    addEventListener("wheel", skip, { passive: true });
    addEventListener("keydown", skip);
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      removeEventListener("scroll", page);
      removeEventListener("pointermove", onMove);
      removeEventListener("resize", onSize);
      removeEventListener("pointerdown", skip);
      removeEventListener("wheel", skip);
      removeEventListener("keydown", skip);
      smooth?.destroy();
      scene?.dispose();
      delete root.dataset.intro;
    };
  }, []);

  const links = [
    ["#features", t("Features", "功能")],
    ["#how", t("How it works", "发射流程")],
    ["/docs", t("Docs", "文档")],
  ];

  return (
    <div
      className="land"
      data-lang={lang}
      onClickCapture={(e) => {
        const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="/app"]');
        if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
        e.preventDefault();
        e.stopPropagation();
        const r = a.getBoundingClientRect();
        router.prefetch(a.getAttribute("href")!);
        wipe(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2, () =>
          router.push(a.getAttribute("href")!),
        );
      }}
    >
      <canvas ref={sky} className="sky" aria-hidden="true" />
      <canvas ref={cover} className="cover" aria-hidden="true" />

      <header className="nav" data-tone={bar}>
        <div className="nav-start">
          <button
            type="button"
            className="nav-brand"
            aria-label={t("AURIO, back to top", "AURIO，回到顶部")}
            onClick={() =>
              scrollY < 80
                ? replay.current()
                : lenis.current
                  ? lenis.current.scrollTo(0, { duration: 1.4 })
                  : scrollTo(0, 0)
            }
          >
            <Mark className="nav-mark" spin />
            <Wordmark className="nav-word" />
          </button>
          <NetBadge />
        </div>
        <nav aria-label={t("Sections", "页面导航")}>
          {links.map(([h, l]) => (
            <a key={h} href={h}>
              {l}
            </a>
          ))}
          <a href={X_URL} target="_blank" rel="noopener">
            X
          </a>
        </nav>
        <div className="nav-end">
          <LangSwitch />
          <Btn href="/app" size="s">
            {t("Open app", "打开应用")}
          </Btn>
        </div>
      </header>

      <main>
        <section className="hero" ref={hero} id="top">
          <div className="hero-in">
            <h1>
              {(lang === "zh" ? ["不止于发射。"] : ["More than", "a launch."]).map((l, i) => (
                <span className="line" key={l} style={{ "--i": i } as React.CSSProperties}>
                  <span>{l} </span>
                </span>
              ))}
            </h1>
            <p
              className="hero-also rise"
              lang={lang === "zh" ? "en" : "zh"}
              style={{ "--i": 2 } as React.CSSProperties}
            >
              {t("不止于发射。", "More than a launch.")}
            </p>
            <p className="rise" style={{ "--i": 3 } as React.CSSProperties}>
              {t("The fair, all-in-one launchpad on BNB Chain.", "BNB Chain 上公平的一站式发射平台。")}
            </p>
            <div className="hero-cta rise" style={{ "--i": 4 } as React.CSSProperties}>
              <Btn href="/app/launch" size="l">
                {t("Launch a coin", "发射代币")}
              </Btn>
              <Btn href="#features" size="l" kind="ghost">
                {t("See what's included", "查看全部功能")}
              </Btn>
            </div>
            {!MAINNET && (
              <p className="hero-net rise" style={{ "--i": 5 } as React.CSSProperties}>
                {LAUNCHES_OPEN
                  ? t("Testnet phase: not live on mainnet yet.", "测试网阶段：尚未在主网上线。")
                  : t(
                      "Testnet phase: not live on mainnet yet, and launches aren't open.",
                      "测试网阶段：尚未在主网上线，暂未开放发射。",
                    )}{" "}
                <a href="/docs#status">{t("Status", "当前状态")}</a>
              </p>
            )}
          </div>
        </section>

        <Features />
        <How />

        <section className="close tone" data-tone="dark" ref={close}>
          <div className="close-in">
            <h2>{t("Launch on AURIO", "在 AURIO 发射")}</h2>
            <div className="close-cta">
              <Btn href="/app/launch" size="l" kind="light">
                {t("Launch a coin", "发射代币")}
              </Btn>
              <a href={X_URL} target="_blank" rel="noopener">
                {t(`Follow @${X_HANDLE} on X`, `在 X 关注 @${X_HANDLE}`)}
              </a>
            </div>
          </div>
          <footer>
            <Wordmark className="foot-word" />
            <p>
              {flapName(t)}
              {t(
                ". Testnet phase: not live on mainnet yet. Contracts are not audited yet. Tokens can lose all of their value.",
                "。测试网阶段：尚未在主网上线。合约尚未审计。代币价值可能归零。",
              )}
            </p>
            <div>
              <a href="/app">{t("App", "应用")}</a>
              <a href="/docs">{t("Docs", "文档")}</a>
              <a href="/risk">{t("Risks", "风险")}</a>
              <a href={X_URL} target="_blank" rel="noopener">
                X
              </a>
              <a href={GITHUB_URL} target="_blank" rel="noopener">
                GitHub
              </a>
              <a href="mailto:team@aurio.sh">{t("Email", "邮箱")}</a>
            </div>
          </footer>
        </section>
      </main>
    </div>
  );
}
