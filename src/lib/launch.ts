import { CREATOR, CREATOR_MAX, DEFAULT_MIX, HOLDERS, MAKER, type Mix, fitMix } from "@/components/FeeMixer";
import { GRADUATE_BNB, H, K, R, SUPPLY, marketCap } from "./curve";
import { stockOf } from "./pairs";

/** Everything a creator can choose. The fair launch rules are left out because they cannot be changed. */
/** one Floor order: a market cap and how much BNB waits there */
export type Level = { cap: number; bnb: number };
export type Pair = "BNB" | "USD1" | "USDT" | "stock";
export type Setup = {
  /** share of the supply the creator buys in the first block */
  first: number;
  maker: { on: boolean; bnb: number; share: number; pace: number; boost: boolean };
  floor: { on: boolean; levels: Level[] };
  /** `sell` is the whole sell fee after graduation in percent, AURIO's part included */
  toll: { on: boolean; sell: number; days: number };
  /** the coin's fee in percent. AURIO's 0.25% is added on top. */
  fee: number;
  /** how the coin's fee is split: Maker, holders, creator */
  mix: Mix;
  creators: { to: string; pct: number }[];
  pair: Pair;
  stock: string;
  /** months the creator's own buy stays locked in Flap's Token Locker */
  badge: { on: boolean; months: number };
  /** days of silence before holders can take over the fees. In development: not in the contracts yet. */
  takeover: { on: boolean; days: number };
};
/** what reusing a ticker costs, by the age of the coin that has it (minutes) */
export const copyFine = (mins: number) => (mins < 1440 ? 0.2 : mins < 10080 ? 0.1 : 0);
export const FIRST_MAX = 2;
export const LEVELS_MAX = 5;
export const CREATORS_MAX = 10;
/** Flap's limit for each side, AURIO's 0.25% included */
export const TAX_MAX = 10;
export const FEE_MIN = 1;
export const AURIO_FEE = 0.25;
export const FEE_MAX = TAX_MAX - AURIO_FEE;
/** the creator's part at its highest, as a share of every trade: 30% of a 9.75% fee is 2.925% */
export const creatorMaxOfTrade = +((FEE_MAX * CREATOR_MAX) / 100).toFixed(3);
export const TOLL_MIN = 1;
/** how many days an Exit Toll can last */
export const TOLL_DAYS = [7, 30, 90, 365] as const;
/** keeps the fee, its split and the toll inside the limits whatever was typed */
export function fit(s: Setup): Setup {
  const between = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
  return {
    ...s,
    fee: between(s.fee, FEE_MIN, FEE_MAX),
    mix: fitMix(s.mix, s.maker.on),
    toll: { ...s.toll, sell: between(s.toll.sell, TOLL_MIN, TAX_MAX) },
  };
}
/** seconds between Maker's launch buys */
export const PACES = [12, 6, 3] as const;
/** market cap (BNB) of an untouched coin, and at graduation */
export const CAP_MIN = marketCap(0);
export const CAP_MAX = marketCap(GRADUATE_BNB);

/** BNB needed to buy a share of the supply as the very first trade */
export const firstBuyCost = (pct: number) => K / (SUPPLY + H - pct * 1e7) - R;

const base = (): Setup => ({
  first: 1,
  maker: { on: true, bnb: 0, share: 0.4, pace: 1, boost: false },
  floor: {
    on: false,
    levels: [
      { cap: 10, bnb: 0.3 },
      { cap: 18, bnb: 0.3 },
      { cap: 32, bnb: 0.4 },
    ],
  },
  toll: { on: false, sell: 5, days: 30 },
  fee: 3,
  mix: DEFAULT_MIX,
  creators: [{ to: "", pct: 100 }],
  pair: "BNB",
  stock: "NVDA",
  badge: { on: false, months: 3 },
  takeover: { on: false, days: 30 },
});
export type Preset = "simple" | "meme" | "project" | "bare";
export const PRESETS: Preset[] = ["simple", "meme", "project", "bare"];
export function preset(p: Preset): Setup {
  const s = base();
  if (p === "meme")
    return {
      ...s,
      maker: { on: true, bnb: 1, share: 0.5, pace: 2, boost: true },
      mix: [50, 30, 20],
    };
  if (p === "project")
    return {
      ...s,
      first: 2,
      maker: { on: true, bnb: 1, share: 0.3, pace: 0, boost: true },
      floor: { ...s.floor, on: true },
      toll: { ...s.toll, on: true },
      mix: [40, 30, 30],
      badge: { on: true, months: 6 },
    };
  if (p === "bare")
    return { ...s, first: 0, maker: { ...s.maker, on: false, boost: false }, fee: 1, mix: [0, 70, 30] };
  return s;
}
/** features the landing page can switch on before someone arrives on the launch page */
export const EXTRAS = ["maker", "floor", "toll", "pair", "badge"] as const;
export type Extra = (typeof EXTRAS)[number];
export const isExtra = (v: string | null): v is Extra => EXTRAS.includes(v as Extra);
export function withExtra(extra: Extra): Setup {
  const s = base();
  if (extra === "maker") s.maker = { ...s.maker, bnb: 1, boost: true };
  else if (extra === "pair") s.pair = "USD1";
  else s[extra].on = true;
  return s;
}
/** the pair's ticker: BNB, USD1, USDT, or the stock's */
export const pairName = (s: Setup) => (s.pair === "stock" ? stockOf(s.stock).ticker : s.pair);
export const floorTotal = (s: Setup) => (s.floor.on ? s.floor.levels.reduce((a, l) => a + l.bnb, 0) : 0);
/** after graduation, AURIO's part included. With an Exit Toll only sells pay, until it ends. */
export const sellTax = (s: Setup) => (s.toll.on ? s.toll.sell : s.fee + AURIO_FEE);
export const buyTax = (s: Setup) => (s.toll.on ? 0 : s.fee + AURIO_FEE);
/**
 * Maker's part comes out of the larger of the other two. When Maker is switched off it goes to holders, because the
 * creator can't take more than 30%.
 */
export function withMaker(s: Setup, on: boolean): Setup {
  const mix: Mix = [...s.mix];
  if (on) {
    const larger = mix[HOLDERS] >= mix[CREATOR] ? HOLDERS : CREATOR;
    const share = Math.min(20, mix[larger]);
    mix[larger] -= share;
    mix[MAKER] += share;
  } else {
    mix[HOLDERS] += mix[MAKER];
    mix[MAKER] = 0;
  }
  return { ...s, mix, maker: { ...s.maker, on }, toll: { ...s.toll, on: on && s.toll.on } };
}
/**
 * Flap's own fee on the curve, in percent. Flap sets it per factory and it isn't final yet (it is 0 on testnet), so this
 * is an estimate, and the site says so wherever it is used.
 */
export const FLAP_FEE_GUESS = 1;
/** AURIO's 0.25% and Flap's fee on the curve */
export const PLATFORM_FEES = AURIO_FEE + FLAP_FEE_GUESS;
/** what the creator pays at launch, in BNB. `tickerAge` is the age in minutes of the coin that has the ticker. */
export function launchCost(s: Setup, tickerAge?: number) {
  // the fees come out of what is sent, like every trade through Flap's Portal
  const firstBuy = firstBuyCost(s.first) / (1 - (s.fee + PLATFORM_FEES) / 100);
  const maker = s.maker.on ? s.maker.bnb : 0;
  const floor = floorTotal(s);
  const ticker = tickerAge === undefined ? 0 : copyFine(tickerAge);
  return { firstBuy, maker, floor, ticker, total: firstBuy + maker + floor + ticker };
}
export const isWallet = (address: string) => /^0x[0-9a-fA-F]{40}$/.test(address.trim());
/** several recipients need valid addresses and shares that add up */
export const creatorsValid = (s: Setup) =>
  s.mix[CREATOR] === 0 ||
  s.creators.length === 1 ||
  (s.creators.every((c) => isWallet(c.to)) && s.creators.reduce((a, c) => a + c.pct, 0) === 100);
/**
 * Tickers the contract accepts: Latin, Greek, Cyrillic, Chinese, Japanese, Korean and emoji. Other alphabets are refused,
 * because some of their letters look the same as Latin ones.
 */
const LETTERS =
  /^[\x20-~À-ÖØ-öø-þĀ-őŔ-ſḀ-ẛẠ-ỹΑ-ωЀ-џ㐀-䶿一-鿿ぁ-ゖァ-ヺー가-힣！-～☀-❵➔-➿⭐🌀-🙏🚀-\u{1f6ff}\u{1f900}-\u{1faff}\u0300-\u036f\u200d\ufe0f]+$/u;
/** something is left once spaces, accents and these signs are taken out */
const COUNTS = /[^\s$,.\-_"'*:;^`~\u0300-\u036f\u200d\ufe0f\u{1f3fb}-\u{1f3ff}]/u;
export const tickerReads = (ticker: string) => LETTERS.test(ticker) && COUNTS.test(ticker);
export const percent = (v: number) => `${+v.toFixed(2)}%`;

type T = (en: string, zh: string) => string;
/** a part of every trade, to 0.001% (the creator's 30% of a 9.75% fee is 2.925%) */
const ofTrade = (fee: number, part: number) => `${+((fee * part) / 100).toFixed(3)}%`;

/**
 * "Of the 3% coin fee: Maker 50%, holders 25%, creator 25%. That is 1.5%, 0.75% and 0.75% of every trade. AURIO's 0.25% is
 * on top." Parts at 0% are left out.
 */
export function splitLine(t: T, fee: number, mix: Mix) {
  const parts = [
    [MAKER, "Maker", "Maker"],
    [HOLDERS, "holders", "持币者"],
    [CREATOR, "creator", "创建者"],
  ] as const;
  const shown = parts.filter(([i]) => mix[i] > 0);
  const each = shown.map(([i]) => ofTrade(fee, mix[i]));
  const list = each.length > 1 ? `${each.slice(0, -1).join(", ")} and ${each[each.length - 1]}` : each[0];
  return t(
    `Of the ${percent(fee)} coin fee: ${shown.map(([i, en]) => `${en} ${mix[i]}%`).join(", ")}. That is ${list} of every trade. AURIO's ${AURIO_FEE}% is on top.`,
    `${percent(fee)} 的代币手续费中：${shown.map(([i, , zh]) => `${zh} ${mix[i]}%`).join("，")}，即每笔交易的 ${each.join("、")}。AURIO 的 ${AURIO_FEE}% 另计。`,
  );
}
