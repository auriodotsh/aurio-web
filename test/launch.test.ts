import { describe, expect, it } from "vitest";
import {
  CREATOR,
  CREATOR_MAX,
  HOLDERS,
  MAKER,
  ORDER,
  fitMix,
  mixValid,
  setShare,
} from "@/components/FeeMixer";
import { SUPPLY, tokensFor } from "@/lib/curve";
import {
  EXTRAS,
  FEE_MAX,
  FEE_MIN,
  FIRST_MAX,
  PRESETS,
  TAX_MAX,
  TOLL_DAYS,
  TOLL_MIN,
  buyTax,
  copyFine,
  creatorMaxOfTrade,
  creatorsValid,
  firstBuyCost,
  fit,
  isWallet,
  launchCost,
  preset,
  sellTax,
  splitLine,
  tickerReads,
  withExtra,
  withMaker,
  pairName,
} from "@/lib/launch";
import { LAUNCHES_OPEN, MAINNET } from "@/lib/launch-status";
import { STOCKS, STOCK_BLOCKED } from "@/lib/pairs";

const setups = [...PRESETS.map(preset), ...EXTRAS.map(withExtra)];

describe("launch setups", () => {
  it("always split the whole fee the way the factory accepts", () => {
    for (const s of setups) expect(mixValid(s.mix), JSON.stringify(s.mix)).toBe(true);
    expect([...ORDER].sort()).toEqual([MAKER, HOLDERS, CREATOR]);
  });

  it("send nothing to Maker when there is none", () => {
    for (const s of setups) if (!s.maker.on) expect(s.mix[MAKER]).toBe(0);
  });

  it("keep the creator inside the first-block limit", () => {
    for (const s of setups) expect(s.first).toBeLessThanOrEqual(FIRST_MAX);
  });

  it("turn on the feature they were opened with", () => {
    expect(withExtra("maker").maker.bnb).toBeGreaterThan(0);
    expect(withExtra("floor").floor.on).toBe(true);
    expect(withExtra("toll").toll.on).toBe(true);
    expect(withExtra("badge").badge.on).toBe(true);
    expect(withExtra("pair").pair).not.toBe("BNB");
  });
});

describe("fees", () => {
  it("stay inside the limits whatever is typed", () => {
    for (const fee of [-5, 0, 0.4, 3, 9.75, 50])
      for (const on of [false, true]) {
        const base = preset("simple");
        const s = fit({ ...base, fee, toll: { on, sell: fee * 4, days: 30 } });
        expect(s.fee).toBeGreaterThanOrEqual(FEE_MIN);
        expect(s.fee).toBeLessThanOrEqual(FEE_MAX);
        expect(sellTax(s)).toBeLessThanOrEqual(TAX_MAX);
        expect(sellTax(s)).toBeGreaterThanOrEqual(TOLL_MIN);
        expect(buyTax(s)).toBeLessThanOrEqual(TAX_MAX);
      }
  });

  it("only charge sells when the Exit Toll is on", () => {
    const s = withExtra("toll");
    expect(buyTax(s)).toBe(0);
    expect(sellTax(s)).toBe(s.toll.sell);
    expect(sellTax({ ...s, toll: { ...s.toll, on: false } })).toBe(s.fee + 0.25);
  });

  it("let the Exit Toll last 30 days unless the creator picks something else, a year at most", () => {
    expect(withExtra("toll").toll.days).toBe(30);
    expect(Math.max(...TOLL_DAYS)).toBe(365);
  });
});

describe("first buy", () => {
  it("costs what the curve charges", () => {
    for (const pct of [0.5, 1, 2]) {
      const tokens = tokensFor(0, firstBuyCost(pct));
      expect((tokens / SUPPLY) * 100).toBeCloseTo(pct, 6);
    }
  });
});

describe("ticker fee", () => {
  it("is 0.2 BNB on day one, 0.1 BNB that week, then free", () => {
    expect([0, 1439, 1440, 10079, 10080].map(copyFine)).toEqual([0.2, 0.2, 0.1, 0.1, 0]);
  });
});

describe("the fee split", () => {
  it("keeps the creator at 30% and holders at 0 or 1% and more", () => {
    expect(fitMix([0, 0, 100])).toEqual([70, 0, 30]);
    expect(fitMix([10, 50, 40], false)).toEqual([0, 70, 30]);
    expect(fitMix([50, 0.4, 25])).toEqual([75, 0, 25]);
    expect(fitMix([50, 0.6, 25])).toEqual([74, 1, 25]);
    expect(mixValid([50, 0, 50])).toBe(false);
    expect(mixValid([60, 0.5, 39.5])).toBe(false);
    expect(mixValid([100, 0, 0])).toBe(true);
  });

  it("gives the creator 2.925% of every trade at most, at the highest fee", () => {
    expect(FEE_MAX).toBe(9.75);
    expect(CREATOR_MAX).toBe(30);
    expect(creatorMaxOfTrade).toBe(2.925);
  });

  it("moves what a part gives up to Maker first, and never past the limits", () => {
    expect(setShare([50, 25, 25], CREATOR, 45)).toEqual([45, 25, 30]);
    expect(setShare([50, 25, 25], HOLDERS, 15)).toEqual([60, 15, 25]);
    expect(setShare([50, 25, 25], MAKER, 90)).toEqual([90, 0, 10]);
    // without Maker, holders can't go under 70% because the creator stops at 30%
    expect(setShare([0, 70, 30], HOLDERS, 60, MAKER)).toEqual([0, 70, 30]);
    for (let i = 0; i < 3; i++)
      for (const v of [-10, 0, 1, 29, 31, 99, 150]) {
        expect(mixValid(setShare([50, 25, 25], i, v))).toBe(true);
        expect(mixValid(setShare([0, 75, 25], i, v, MAKER))).toBe(true);
      }
    expect(CREATOR_MAX).toBe(30);
  });

  it("is said plainly, without parts at 0%", () => {
    const t = (en: string) => en;
    expect(splitLine(t, 1, [50, 25, 25])).toBe(
      "Of the 1% coin fee: Maker 50%, holders 25%, creator 25%. That is 0.5%, 0.25% and 0.25% of every trade. AURIO's 0.25% is on top.",
    );
    expect(splitLine(t, 2, [0, 70, 30])).toBe(
      "Of the 2% coin fee: holders 70%, creator 30%. That is 1.4% and 0.6% of every trade. AURIO's 0.25% is on top.",
    );
    // the most a creator can take: 30% of the highest fee
    expect(splitLine(t, 9.75, [70, 0, 30])).toBe(
      "Of the 9.75% coin fee: Maker 70%, creator 30%. That is 6.825% and 2.925% of every trade. AURIO's 0.25% is on top.",
    );
    expect(splitLine(t, 3, [0, 100, 0])).toBe(
      "Of the 3% coin fee: holders 100%. That is 3% of every trade. AURIO's 0.25% is on top.",
    );
  });

  it("stays inside the limits whatever is typed", () => {
    const s = fit({ ...preset("simple"), mix: [0, 0, 100] });
    expect(mixValid(s.mix)).toBe(true);
    expect(s.mix[CREATOR]).toBe(30);
  });
});

describe("switching Maker", () => {
  it("keeps the split valid and gives Maker's part to holders", () => {
    for (const s of setups) {
      const on = withMaker(withMaker(s, false), true);
      expect(mixValid(on.mix)).toBe(true);
      expect(on.mix[MAKER]).toBeGreaterThan(0);
      const off = withMaker(s, false);
      expect(mixValid(off.mix)).toBe(true);
      expect(off.mix[MAKER]).toBe(0);
      expect(off.mix[HOLDERS]).toBe(s.mix[HOLDERS] + s.mix[MAKER]);
      expect(off.mix[CREATOR]).toBe(s.mix[CREATOR]);
    }
  });

  it("also switches off the Exit Toll, which pays into Maker", () => {
    expect(withMaker(withExtra("toll"), false).toll.on).toBe(false);
  });
});

describe("status", () => {
  it("says launches are closed while AURIO isn't on mainnet", () => {
    expect(MAINNET).toBe(false);
    expect(LAUNCHES_OPEN).toBe(false);
  });
});

describe("launch cost", () => {
  it("adds up what is switched on", () => {
    const s = preset("project");
    const cost = launchCost(s, 60);
    expect(cost.ticker).toBe(0.2);
    expect(cost.total).toBeCloseTo(cost.firstBuy + cost.maker + cost.floor + cost.ticker, 12);
  });

  it("adds the fees taken from the first buy, as the curve charges them", () => {
    const s = { ...preset("bare"), first: 1 };
    const cost = launchCost(s);
    expect(cost.firstBuy).toBeGreaterThan(firstBuyCost(1));
  });

  it("is zero when nothing is bought or funded", () => {
    expect(launchCost(preset("bare")).total).toBeCloseTo(0, 9);
  });
});

describe("fee recipients", () => {
  const wallet = `0x${"a1".repeat(20)}`;
  const split = (...shares: [string, number][]) => ({
    ...preset("simple"),
    creators: shares.map(([to, pct]) => ({ to, pct })),
  });

  it("need no address when there is only the launching wallet", () => {
    expect(creatorsValid(split(["", 100]))).toBe(true);
  });

  it("need valid addresses and 100% in total", () => {
    expect(creatorsValid(split([wallet, 60], [wallet, 40]))).toBe(true);
    expect(creatorsValid(split([wallet, 60], [wallet, 30]))).toBe(false);
    expect(creatorsValid(split([wallet, 60], ["0x123", 40]))).toBe(false);
    expect(isWallet(` ${wallet} `)).toBe(true);
  });
});

describe("tickers", () => {
  it("accepts what people type", () => {
    for (const ok of [
      "PEPE",
      "1INCH",
      "4",
      "币安人生",
      "電梯",
      "ワン",
      "강남",
      "🐸",
      "👍🏽",
      "C++",
      "ŞEKER",
      "ЖУК",
    ])
      expect(tickerReads(ok), ok).toBe(true);
  });
  it("refuses alphabets that look like Latin, and tickers with nothing in them", () => {
    for (const no of ["ꓔꓳꓮꓢꓔ", "ᎢOAᏚᎢ", "ᴛᴏᴀsᴛ", "🇹🇴🇦🇸🇹", "TOAՏT", "$", "...", "'"])
      expect(tickerReads(no), no).toBe(false);
  });
});

describe("pairs", () => {
  it("names the pair by its ticker, and BNB stays the default", () => {
    expect(preset("simple").pair).toBe("BNB");
    expect(pairName({ ...preset("simple"), pair: "stock", stock: "TSLA" })).toBe("TSLA");
    expect(pairName({ ...preset("simple"), pair: "stock", stock: "nope" })).toBe(STOCKS[0].ticker);
    expect(pairName({ ...preset("simple"), pair: "USDT" })).toBe("USDT");
  });
  it("closes stocks to the US and its territories only", () => {
    for (const c of ["US", "PR", "GU", "VI", "AS", "MP", "UM"]) expect(STOCK_BLOCKED).toContain(c);
    for (const c of ["LV", "DE", "SG", "AE"]) expect(STOCK_BLOCKED).not.toContain(c);
  });
  it("lists each stock once", () => {
    expect(new Set(STOCKS.map((s) => s.ticker)).size).toBe(STOCKS.length);
  });
});
