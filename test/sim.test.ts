import { describe, expect, it } from "vitest";
import { MAKER, Sim } from "@/lib/sim";

const SEEDS = [1, 7, 42, 77, 909, 4021];
const total = (sim: Sim, kind: string) =>
  sim.marks.reduce((sum, m) => (m.kind === kind ? sum + m.bnb : sum), 0);

describe("market simulation", () => {
  it("never lets Maker spend BNB it does not have", () => {
    for (const seed of SEEDS) {
      const sim = new Sim(2, 0.9, seed);
      for (let i = 0; i < 1500; i++) {
        if (i % 200 === 100) sim.sell(1.2);
        sim.tick();
        expect(sim.launch).toBeGreaterThanOrEqual(-1e-9);
        expect(sim.dump).toBeGreaterThanOrEqual(-1e-9);
      }
    }
  });

  it("does not trade for a coin without a budget", () => {
    const sim = new Sim(0, 0.9, 3);
    for (let i = 0; i < 400; i++) sim.tick();
    expect(sim.marks.filter((m) => m.kind === "launch" || m.kind === "catch")).toHaveLength(0);
  });

  it("sends 5% of the budget to the weekly burn", () => {
    expect(new Sim(2).cash).toBeCloseTo(1.9, 12);
  });
});

describe("Maker's limits", () => {
  it("buys back at most 30% of what others sell", () => {
    for (const seed of SEEDS) {
      const sim = new Sim(8, 4, seed);
      for (let i = 0; i < 60; i++) sim.tick();
      const before = total(sim, "catch");
      sim.sell(1.2);
      sim.tick();
      for (let i = 0; i < 8; i++) sim.tick();
      // other sellers in those few steps count too: at most 0.18 BNB each
      expect(total(sim, "catch") - before).toBeLessThanOrEqual((1.2 + 9 * 0.18) * MAKER.match);
    }
  });

  it("buys back only after a drop", () => {
    for (const seed of SEEDS) {
      const sim = new Sim(4, 4, seed);
      for (let i = 0; i < 60; i++) sim.tick();
      sim.sell(0.02);
      const before = total(sim, "catch");
      sim.tick();
      expect(total(sim, "catch")).toBe(before);
    }
  });

  it("spends at most half of its reserve in an hour", () => {
    for (const seed of SEEDS) {
      const sim = new Sim(1, 6, seed);
      const reserve = sim.dump;
      for (let i = 0; i < MAKER.hour - 1; i++) {
        if (i % 40 === 20) sim.sell(1);
        sim.tick();
      }
      const sold = total(sim, "refill");
      expect(total(sim, "catch")).toBeLessThanOrEqual((reserve + sold) * MAKER.hourly + 1e-9);
    }
  });

  it("waits ten minutes after a buy before it sells, and one minute after a sell", () => {
    for (const seed of SEEDS) {
      const sim = new Sim(1, 0.9, seed);
      for (let i = 0; i < 880; i++) sim.tick();
      let bought = -Infinity;
      let sold = -Infinity;
      for (const m of sim.marks) {
        if (m.kind === "refill") {
          expect(m.i - bought).toBeGreaterThanOrEqual(MAKER.look);
          sold = m.i;
        } else if (m.kind === "launch" || m.kind === "catch") {
          expect(m.i - sold).toBeGreaterThanOrEqual(8);
          bought = m.i;
        }
      }
    }
  });
});
