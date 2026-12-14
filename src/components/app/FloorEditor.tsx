"use client";
import { useRef, useState } from "react";
import { Icon } from "@/components/ui";
import { money, useBnb } from "@/lib/bnb-price";
import { useLang } from "@/lib/i18n";
import { CAP_MAX, CAP_MIN, LEVELS_MAX } from "@/lib/launch";
import type { Level } from "@/lib/sim";

const LO = CAP_MIN * 1.06;
const HI = CAP_MAX * 0.94;
const SPAN = Math.log(CAP_MAX / CAP_MIN);
const at = (cap: number) => Math.log(cap / CAP_MIN) / SPAN;
const capAt = (p: number) => Math.min(HI, Math.max(LO, CAP_MIN * Math.exp(p * SPAN)));
const round = (v: number) => Math.round(v * 10) / 10;

/** Buy orders on a small chart. Drag a line to move it, type how much BNB it holds. */
export function FloorEditor({ levels, onChange }: { levels: Level[]; onChange: (l: Level[]) => void }) {
  const { t } = useLang();
  const usd = useBnb();
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef(-1);
  const set = (i: number, v: Partial<Level>) =>
    onChange(levels.map((l, k) => (k === i ? { ...l, ...v } : l)));
  const most = Math.max(...levels.map((l) => l.bnb), 0.01);
  const order = levels.map((l, i) => ({ l, i })).sort((a, b) => b.l.cap - a.l.cap);
  const add = () => {
    // into the widest empty space
    const caps = [CAP_MIN, ...levels.map((l) => l.cap), CAP_MAX].map(at).sort((a, b) => a - b);
    let best = 0;
    for (let i = 1; i < caps.length; i++)
      if (caps[i] - caps[i - 1] > caps[best + 1] - caps[best]) best = i - 1;
    onChange([...levels, { cap: round(capAt((caps[best] + caps[best + 1]) / 2)), bnb: 0.3 }]);
  };
  return (
    <div className="floor">
      <div className="floor-chart" ref={box}>
        <svg viewBox="0 0 600 240" preserveAspectRatio="none" aria-hidden="true">
          <path
            d="M0 232C60 226 92 190 130 168S190 150 222 104 280 52 318 40s60 34 92 58 58-12 90 18 60 46 100 54V240H0Z"
            className="floor-area"
          />
          <path
            d="M0 232C60 226 92 190 130 168S190 150 222 104 280 52 318 40s60 34 92 58 58-12 90 18 60 46 100 54"
            className="floor-line"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span className="floor-top">{t("Graduation", "毕业")}</span>
        <span className="floor-bot">{t("Launch", "发射")}</span>
        {levels.map((l, i) => (
          <button
            key={i}
            type="button"
            role="slider"
            className="floor-level"
            style={
              {
                top: `${((1 - at(l.cap)) * 100).toFixed(2)}%`,
                "--w": (l.bnb / most).toFixed(3),
              } as React.CSSProperties
            }
            aria-label={t("Buy order, market cap", "买单对应的市值")}
            aria-valuemin={Math.round(LO)}
            aria-valuemax={Math.round(HI)}
            aria-valuenow={Math.round(l.cap)}
            aria-valuetext={money(l.cap, usd)}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = i;
            }}
            onPointerMove={(e) => {
              if (drag.current !== i) return;
              const r = box.current!.getBoundingClientRect();
              set(i, { cap: round(capAt(1 - (e.clientY - r.top) / r.height)) });
            }}
            onPointerUp={() => (drag.current = -1)}
            onPointerCancel={() => (drag.current = -1)}
            onKeyDown={(e) => {
              const k = { ArrowUp: 1.04, ArrowRight: 1.04, ArrowDown: 0.96, ArrowLeft: 0.96 }[e.key];
              if (k) {
                e.preventDefault();
                set(i, { cap: round(Math.min(HI, Math.max(LO, l.cap * k))) });
              }
            }}
          >
            <i />
            <span className="num">{money(l.cap, usd)}</span>
          </button>
        ))}
      </div>
      <ul className="floor-rows">
        {order.map(({ l, i }) => (
          <li key={i}>
            <span>
              {t("At", "价格")} <b className="num">{money(l.cap, usd)}</b>
            </span>
            <label>
              <span>{t("buy", "买入")}</span>
              <Amount
                value={l.bnb}
                max={50}
                onChange={(v) => set(i, { bnb: v })}
                label={t("BNB for this order", "此买单的 BNB")}
              />
              <span>BNB</span>
            </label>
            <button
              type="button"
              aria-label={t("Remove this order", "删除此买单")}
              disabled={levels.length === 1}
              onClick={() => onChange(levels.filter((_, k) => k !== i))}
            >
              <Icon name="close" />
            </button>
          </li>
        ))}
      </ul>
      {levels.length < LEVELS_MAX && (
        <button type="button" className="adder" onClick={add}>
          <Icon name="plus" />
          {t("Add an order", "添加买单")}
        </button>
      )}
    </div>
  );
}

/** a number box that lets you type freely and only tidies up when you leave it */
export function Amount({
  value,
  onChange,
  max,
  step = 0.1,
  label,
  id,
  className = "amount",
}: {
  value: number;
  onChange: (v: number) => void;
  max: number;
  step?: number;
  label: string;
  id?: string;
  className?: string;
}) {
  const [typing, setTyping] = useState<string | null>(null);
  const text = typing ?? String(value);
  return (
    <input
      id={id}
      className={`${className} num`}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      aria-label={label}
      value={text}
      style={{ width: `${Math.max(1, text.length) * 0.56 + (className === "big" ? 0.02 : 0.2)}em` }}
      onFocus={(e) => {
        setTyping(String(value));
        e.target.select();
      }}
      onBlur={() => setTyping(null)}
      onChange={(e) => {
        const v = e.target.value.replace(",", ".");
        if (!/^\d*\.?\d*$/.test(v)) return;
        setTyping(v);
        onChange(Math.min(max, +v || 0));
      }}
      onKeyDown={(e) => {
        const k = { ArrowUp: step, ArrowDown: -step }[e.key];
        if (!k) return;
        e.preventDefault();
        const v = Math.min(max, Math.max(0, +(value + k).toFixed(4)));
        setTyping(String(v));
        onChange(v);
      }}
    />
  );
}
