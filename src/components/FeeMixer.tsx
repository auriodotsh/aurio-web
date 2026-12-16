"use client";
import { useRef } from "react";
import { useLang } from "@/lib/i18n";

/** Parts of the coin's fee in whole percents, in the order the contracts use: Maker, holders, creator. */
export type Mix = number[];
export const MAKER = 0;
export const HOLDERS = 1;
export const CREATOR = 2;
/** the factory refuses a creator part over 30% of the coin's fee */
export const CREATOR_MAX = 30;
/** and a holders' part above 0 and under 1% */
export const HOLDERS_MIN = 1;
export const DEFAULT_MIX: Mix = [50, 25, 25];
/** the order parts are shown in */
export const ORDER = [CREATOR, HOLDERS, MAKER] as const;

const most = (i: number) => (i === CREATOR ? CREATOR_MAX : 100);
const sum = (m: Mix) => m.reduce((a, b) => a + b, 0);

/** what the factory accepts: three whole parts that add up to 100, the creator 30% at most, holders 0 or 1% and more */
export const mixValid = (m: Mix) =>
  m.length === 3 &&
  m.every((v) => Number.isInteger(v) && v >= 0) &&
  sum(m) === 100 &&
  m[CREATOR] <= CREATOR_MAX &&
  (m[HOLDERS] === 0 || m[HOLDERS] >= HOLDERS_MIN);

/** Maker gets the rest. Without Maker, holders do, because the creator can't take more than 30%. */
export function fitMix(mix: Mix, maker = true): Mix {
  const creator = Math.round(Math.min(CREATOR_MAX, Math.max(0, mix[CREATOR] ?? 0)));
  let holders = maker ? Math.round(Math.min(100 - creator, Math.max(0, mix[HOLDERS] ?? 0))) : 100 - creator;
  if (holders > 0 && holders < HOLDERS_MIN) holders = HOLDERS_MIN;
  return [100 - holders - creator, holders, creator];
}

/** Sets one part. The difference goes to Maker first, as it gets the rest, then to holders, then to the creator. */
export function setShare(mix: Mix, i: number, value: number, skip = -1): Mix {
  const n = [...mix];
  n[i] = Math.round(Math.min(most(i), Math.max(0, value)));
  if (i === HOLDERS && n[i] > 0 && n[i] < HOLDERS_MIN) n[i] = HOLDERS_MIN;
  let over = sum(n) - 100;
  for (const j of [MAKER, HOLDERS, CREATOR]) {
    if (j === i || j === skip || !over) continue;
    const next = Math.min(most(j), Math.max(0, n[j] - over));
    over -= n[j] - next;
    n[j] = next;
  }
  n[i] -= over;
  return n;
}

/** `pair` is what holders are paid in: BNB, or the coin's other pair */
export function useSlotText(pair = "BNB") {
  const { t } = useLang();
  return [
    { name: "Maker", text: t("The rest. A market maker for your coin", "其余部分，用于代币的做市商") },
    { name: t("Holders", "持币者"), text: t(`Claimed as ${pair}, by holdings`, `按持仓比例以 ${pair} 领取`) },
    {
      name: t("Creator", "创建者"),
      text: t("Up to 30%, to up to 10 wallets", "最多 30%，可分给最多 10 个钱包"),
    },
  ];
}

/** Three parts that always add up to 100. Drag a divider or use the steppers. */
export function FeeMixer({
  mix,
  onChange,
  amount,
  children,
  skip = -1,
  pair,
}: {
  mix: Mix;
  onChange: (m: Mix) => void;
  amount?: number;
  children?: React.ReactNode;
  /** a part that is switched off elsewhere */ skip?: number;
  /** what holders are paid in, BNB by default */
  pair?: string;
}) {
  const { t } = useLang();
  const slots = useSlotText(pair);
  const bar = useRef<HTMLDivElement>(null);
  const drag = useRef<{ i: number; x: number; from: Mix } | null>(null);

  const shown = ORDER.filter((i) => i !== skip);
  /** moves the divider after the k-th part on screen, keeping the creator under its limit */
  const move = (k: number, by: number, from = mix) => {
    const [a, b] = [shown[k], shown[k + 1]];
    const low = Math.max(-from[a], from[b] - most(b));
    const high = Math.min(from[b], most(a) - from[a]);
    const d = Math.min(high, Math.max(low, Math.round(by)));
    const n = [...from];
    n[a] += d;
    n[b] -= d;
    onChange(fitMix(n, skip !== MAKER));
  };
  const step = (i: number, by: number) => setShare(mix, i, mix[i] + by, skip);
  const stuck = (i: number, by: number) => step(i, by)[i] === mix[i];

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
          const total = shown.slice(0, k + 1).reduce<number>((all, j) => all + mix[j], 0);
          const next = shown[k + 1];
          return (
            <button
              key={i}
              type="button"
              role="slider"
              className="seg-grip"
              style={{ left: `${total}%` }}
              aria-label={t(
                `Between ${slots[i].name} and ${slots[next].name}`,
                `${slots[i].name} 与 ${slots[next].name} 之间`,
              )}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={total}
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
                onClick={() => onChange(step(i, -5))}
                disabled={stuck(i, -1)}
                aria-label={t(`Less for ${slots[i].name}`, `调低「${slots[i].name}」的比例`)}
              >
                −
              </button>
              <output className="num">{mix[i]}%</output>
              <button
                type="button"
                onClick={() => onChange(step(i, 5))}
                disabled={stuck(i, 1)}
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
