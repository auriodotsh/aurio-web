"use client";
import { useRef } from "react";
import { useLang } from "@/lib/i18n";

export type Mix = number[];
export const DEFAULT_MIX: Mix = [20, 20, 10, 45, 5];
/** the order shares are shown in; the stored order is the one the contracts use */
export const ORDER = [3, 1, 2, 4, 0] as const;

export function useSlotText() {
  const { t } = useLang();
  return [
    { name: "Maker", text: t("Trades your coin", "用于交易你的代币") },
    { name: t("Holders", "持币者"), text: t("In proportion to holdings", "按持仓比例分配") },
    { name: t("Traders", "交易者"), text: t("Cashback on trades", "交易返现") },
    { name: t("Creator", "创建者"), text: t("Up to 10 wallets", "最多分给 10 个钱包") },
    { name: t("Callers", "推广者"), text: t("Referral links that bring buyers", "通过推广链接带来买家") },
  ];
}

/** Five shares that always add up to 100. Drag a divider or use the steppers. */
export function FeeMixer({
  mix,
  onChange,
  amount,
  children,
  skip = -1,
}: {
  mix: Mix;
  onChange: (m: Mix) => void;
  amount?: number;
  children?: React.ReactNode;
  /** a share that is switched off elsewhere */ skip?: number;
}) {
  const { t } = useLang();
  const slots = useSlotText();
  const bar = useRef<HTMLDivElement>(null);
  const drag = useRef<{ i: number; x: number; from: Mix } | null>(null);

  const shown = ORDER.filter((i) => i !== skip);
  /** moves the divider after the k-th share on screen */
  const move = (k: number, by: number, from = mix) => {
    const [a, b] = [shown[k], shown[k + 1]];
    const d = Math.round(Math.max(-from[a], Math.min(from[b], by)));
    const n = [...from];
    n[a] += d;
    n[b] -= d;
    onChange(n);
  };
  const step = (i: number, by: number) => {
    const n = [...mix];
    if (by < 0) {
      const d = Math.min(n[i], -by);
      n[i] -= d;
      const to = i === 3 ? 1 : 3;
      n[to] += d;
    } else {
      let need = Math.min(by, 100 - n[i]);
      const got = need;
      while (need > 0) {
        let k = -1;
        n.forEach((v, j) => j !== i && j !== skip && v > 0 && (k < 0 || v > n[k]) && (k = j));
        if (k < 0) break;
        const d = Math.min(need, n[k]);
        n[k] -= d;
        need -= d;
      }
      n[i] += got - need;
    }
    onChange(n);
  };

  return (
    <div className="mixer">
      <div className="mixer-bar" ref={bar}>
        {shown.map((i) => (
          <div
            key={i}
            data-tight={mix[i] < 15}
            className={`seg seg-${i}`}
            style={{ flexGrow: Math.max(mix[i], 0.001) }}
          >
            {mix[i] >= 8 && <b className="num">{mix[i]}%</b>}
            {mix[i] >= 15 && <span>{slots[i].name}</span>}
          </div>
        ))}
        {shown.slice(0, -1).map((i, k) => {
          const sum = shown.slice(0, k + 1).reduce<number>((total, j) => total + mix[j], 0);
          const next = shown[k + 1];
          return (
            <button
              key={i}
              type="button"
              role="slider"
              className="seg-grip"
              style={{ left: `${sum}%` }}
              aria-label={t(
                `Between ${slots[i].name} and ${slots[next].name}`,
                `${slots[i].name} 与 ${slots[next].name} 之间`,
              )}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={sum}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current = { i: k, x: e.clientX, from: mix };
              }}
              onPointerMove={(e) => {
                const d = drag.current;
                if (d) move(d.i, ((e.clientX - d.x) / bar.current!.clientWidth) * 100, d.from);
              }}
              onPointerUp={() => (drag.current = null)}
              onPointerCancel={() => (drag.current = null)}
              onKeyDown={(e) => {
                const by = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
                if (by) {
                  e.preventDefault();
                  move(k, by);
                }
              }}
            />
          );
        })}
      </div>
      {children}
      <ul className="mixer-rows">
        {shown.map((i) => (
          <li key={i} data-off={mix[i] === 0}>
            <i className={`seg-${i}`} />
            <div>
              <b>{slots[i].name}</b>
              <span>{slots[i].text}</span>
            </div>
            {amount !== undefined && <em className="num">{((amount * mix[i]) / 100).toFixed(3)} BNB</em>}
            <div className="stepper">
              <button
                type="button"
                onClick={() => step(i, -5)}
                disabled={mix[i] === 0}
                aria-label={t(`Less for ${slots[i].name}`, `调低「${slots[i].name}」的比例`)}
              >
                −
              </button>
              <output className="num">{mix[i]}%</output>
              <button
                type="button"
                onClick={() => step(i, 5)}
                disabled={mix[i] === 100}
                aria-label={t(`More for ${slots[i].name}`, `调高「${slots[i].name}」的比例`)}
              >
                +
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
