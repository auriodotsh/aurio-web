"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from "react";

export type Lang = "en" | "zh";
const KEY = "aurio-lang";
const subs = new Set<() => void>();
let current: Lang | null = null;
const read = (): Lang => {
  if (current) return current;
  try {
    current = localStorage.getItem(KEY) === "zh" ? "zh" : "en";
  } catch {
    current = "en";
  }
  return current;
};
const Ctx = createContext<{
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (en: string, zh: string) => string;
} | null>(null);

export function LangProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore<Lang>(
    (cb) => (subs.add(cb), () => subs.delete(cb)),
    read,
    () => "en",
  );
  const setLang = useCallback((l: Lang) => {
    current = l;
    try {
      localStorage.setItem(KEY, l);
    } catch {}
    subs.forEach((s) => s());
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  }, [lang]);
  const value = useMemo(
    () => ({
      lang,
      setLang,
      t: (en: string, zh: string) => (lang === "zh" ? zh : en.replaceAll("'", "\u2019")),
    }),
    [lang, setLang],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function useLang() {
  const c = useContext(Ctx);
  if (!c) throw new Error("LangProvider missing");
  return c;
}

export function LangSwitch({ dark = false }: { dark?: boolean }) {
  const { lang, setLang, t } = useLang();
  return (
    <div
      className={`lang ${dark ? "lang-dark" : ""}`}
      role="group"
      aria-label={t("Language", "语言")}
      data-lang={lang}
    >
      <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")}>
        EN
      </button>
      <button type="button" aria-pressed={lang === "zh"} onClick={() => setLang("zh")} lang="zh-CN">
        中文
      </button>
    </div>
  );
}
