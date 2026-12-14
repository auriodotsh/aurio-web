import { describe, expect, it } from "vitest";
import { ORDER } from "@/components/FeeMixer";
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
  creatorsValid,
  firstBuyCost,
  fit,
  isWallet,
  launchCost,
  preset,
  sellTax,
  tickerReads,
  withExtra,
  withMaker,
} from "@/lib/launch";

const setups = [...PRESETS.map(preset), ...EXTRAS.map(withExtra)];

describe("launch setups", () => {
  it("always split the whole fee", () => {
    for (const s of setups) expect(s.mix.reduce((a, b) => a + b, 0)).toBe(100);
    expect([...ORDER].sort()).toEqual([0, 1, 2, 3, 4]);
  });

  it("send nothing to Maker when there is none", () => {
    for (const s of setups) if (!s.maker.on) expect(s.mix[0]).toBe(0);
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

describe("switching Maker", () => {
  it("keeps the split at 100% and returns the share to the creator", () => {
    for (const s of setups) {
      const on = withMaker(withMaker(s, false), true);
      expect(on.mix.reduce((a, b) => a + b, 0)).toBe(100);
      expect(on.mix[0]).toBeGreaterThan(0);
      const off = withMaker(s, false);
      expect(off.mix[0]).toBe(0);
      expect(off.mix[3]).toBe(s.mix[3] + s.mix[0]);
    }
  });

  it("also switches off the Exit Toll, which pays into Maker", () => {
    expect(withMaker(withExtra("toll"), false).toll.on).toBe(false);
  });
});

describe("launch cost", () => {
  it("adds up what is switched on", () => {
    const s = preset("project");
    const cost = launchCost(s, 60);
    expect(cost.ticker).toBe(0.2);
    expect(cost.total).toBeCloseTo(cost.firstBuy + cost.maker + cost.floor + cost.ticker, 12);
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
