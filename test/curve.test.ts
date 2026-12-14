import { describe, expect, it } from "vitest";
import { GRADUATE_BNB, SUPPLY, afterSell, estimate, marketCap, tokensFor, tokensLeft } from "@/lib/curve";

describe("bonding curve", () => {
  it("starts with the full supply and leaves 200M for the pool at graduation", () => {
    expect(tokensLeft(0)).toBeCloseTo(SUPPLY, 0);
    expect(tokensLeft(GRADUATE_BNB)).toBeCloseTo(2e8, 0);
  });

  it("gives back the same BNB when the same tokens are sold", () => {
    for (const start of [0, 2, 9.5]) {
      const bought = tokensFor(start, 1.5);
      expect(afterSell(start + 1.5, bought)).toBeCloseTo(start, 9);
    }
  });

  it("never pays out more than the reserve", () => {
    expect(afterSell(1, SUPPLY)).toBe(0);
  });

  it("gets more expensive as BNB comes in", () => {
    const caps = [0, 1, 4, 8, 16].map(marketCap);
    expect(caps).toEqual([...caps].sort((a, b) => a - b));
    expect(tokensFor(8, 1)).toBeLessThan(tokensFor(0, 1));
  });
});

describe("Maker estimate", () => {
  it("never plans to spend more than the budget", () => {
    for (const budget of [0.1, 1, 10])
      for (const launchShare of [0.1, 0.5, 0.9]) {
        const { size, seconds, hour } = estimate({ budget, launchShare, every: 6 });
        expect((seconds / 6 - 1) * size).toBeLessThanOrEqual(budget * 0.95 * launchShare + 1e-9);
        expect(hour).toBeLessThanOrEqual(budget * 0.95 * (1 - launchShare) + 1e-9);
      }
  });
});
