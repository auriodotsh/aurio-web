import { describe, expect, it } from "vitest";
import { Sim } from "@/lib/sim";

describe("market simulation", () => {
  it("never lets Maker spend BNB it does not have", () => {
    for (const seed of [1, 7, 42, 909]) {
      const sim = new Sim(2, 0.9, seed);
      for (let i = 0; i < 1500; i++) {
        if (i % 200 === 100) sim.sell(1.2);
        sim.tick();
        expect(sim.cash).toBeGreaterThanOrEqual(-1e-9);
      }
    }
  });

  it("does not trade for a coin without a budget", () => {
    const sim = new Sim(0, 0.9, 3);
    for (let i = 0; i < 400; i++) sim.tick();
    expect(sim.marks.filter((m) => m.kind === "launch" || m.kind === "catch")).toHaveLength(0);
  });
});
