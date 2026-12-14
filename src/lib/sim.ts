import { FLAP_FEE, GRADUATE_BNB, R, K, SUPPLY, afterSell, marketCap, tokensFor } from "./curve";

/**
 * One coin, two worlds. The same made-up trades hit the same curve; only one side has Maker (and a Floor).
 * Maker only trades against other people: it buys at launch, buys drops, and sells a little into runs.
 * The trades come from a seed, so the same history can be played again with a different budget.
 */
export type Mode = "buying" | "catching" | "refilling" | "resting";
export type Mark = { i: number; kind: "launch" | "catch" | "refill" | "dump" | "floor"; bnb: number };
export type Level = { cap: number; bnb: number };
export type Order = Level & { left: number; armed: boolean };
export type SimOptions = { share?: number; floor?: Level[] };
const FEE = FLAP_FEE + 0.03;
const TOP = GRADUATE_BNB - 0.2;
/** reserve at which the coin has this market cap (BNB) */
const reserveAt = (cap: number) => Math.sqrt((cap * K) / SUPPLY) - R;

export class Sim {
  withMaker: number[] = [];
  without: number[] = [];
  marks: Mark[] = [];
  orders: Order[] = [];
  /** points dropped from the front of the history, so a chart can keep its place */
  base = 0;
  step = 0;
  y = 0.9;
  z = 0.9;
  launch = 0;
  dump = 0;
  bag = 0;
  spent = 0;
  mode: Mode = "buying";
  private ticks = 0;
  private sells: { at: number; bnb: number }[] = [];
  private seed = 7;
  private peak = 0;
  private hold = 0;
  private push = 0;
  private lastBuy = 0;
  constructor(
    public budget: number,
    private start = 0.9,
    private seed0 = 7,
    private opt: SimOptions = {},
  ) {
    this.reset(budget);
  }
  private rnd() {
    this.seed = (this.seed * 16807) % 2147483647;
    return this.seed / 2147483647;
  }
  reset(budget: number) {
    this.sells = [];
    this.clear(budget);
  }
  private clear(budget: number) {
    const share = this.opt.share ?? 0.4;
    this.budget = budget;
    this.launch = budget * share;
    this.dump = budget * (1 - share);
    this.y = this.z = this.start;
    this.bag = this.spent = this.step = this.hold = this.push = this.base = this.ticks = this.lastBuy = 0;
    this.seed = this.seed0;
    this.withMaker = [];
    this.without = [];
    this.marks = [];
    this.orders = (this.opt.floor ?? []).map((l) => ({ ...l, left: l.bnb, armed: false }));
    this.mode = "buying";
    this.peak = marketCap(this.y);
  }
  /** play the same trades again with a different amount in Maker */
  rebudget(budget: number) {
    const ticks = Math.min(this.ticks, 2400);
    const sells = this.sells;
    this.clear(budget);
    let k = 0;
    while (this.ticks < ticks) {
      while (k < sells.length && sells[k].at <= this.ticks) this.hit(sells[k++].bnb);
      this.tick();
    }
    this.sells = sells;
  }
  get cash() {
    return this.launch + this.dump;
  }
  /** a holder sells tokens worth about `bnb` */
  sell(bnb: number) {
    this.sells.push({ at: this.ticks, bnb });
    this.hit(bnb);
  }
  private hit(bnb: number) {
    const tokens = tokensFor(Math.max(0, this.z - bnb), Math.min(bnb, this.z));
    this.y = afterSell(this.y, tokens);
    this.z = afterSell(this.z, tokens);
    this.marks.push({ i: this.step, kind: "dump", bnb });
    this.hold = 3;
  }
  private makerBuy(bnb: number, kind: "launch" | "catch") {
    const got = bnb * (1 - FEE);
    this.bag += tokensFor(this.y, got);
    this.y = Math.min(TOP, this.y + got);
    this.spent += bnb;
    this.lastBuy = this.ticks;
    this.marks.push({ i: this.step, kind, bnb });
  }
  /** Floor orders wake up once the price has been above them, and buy when it falls back */
  private floor() {
    const cap = marketCap(this.y);
    for (const o of this.orders) {
      if (cap > o.cap * 1.04) o.armed = true;
      if (!o.armed || o.left < 0.0005 || cap >= o.cap) continue;
      const use = Math.min(o.left, Math.max(0.002, (reserveAt(o.cap) - this.y) / (1 - FEE)));
      o.left -= use;
      this.y = Math.min(TOP, this.y + use * (1 - FEE));
      this.marks.push({ i: this.step, kind: "floor", bnb: use });
    }
  }
  tick() {
    this.step++;
    this.ticks++;
    // other people
    if (this.rnd() < 0.5) {
      const up = this.rnd() < (this.push > 0 ? 0.78 : this.z > 5 ? 0.44 : 0.565);
      const size = 0.018 + this.rnd() ** 3 * 0.16;
      if (up) {
        this.y = Math.min(TOP, this.y + size * (1 - FEE));
        this.z = Math.min(TOP, this.z + size * (1 - FEE));
      } else {
        const tokens = tokensFor(Math.max(0, this.z - size), Math.min(size, this.z));
        this.y = afterSell(this.y, tokens);
        this.z = afterSell(this.z, tokens);
      }
    }
    if (this.push > 0) this.push--;
    if (this.ticks % 260 === 150) this.push = 46;
    if (this.orders.length) this.floor();
    // Maker
    const cap = marketCap(this.y);
    this.peak = Math.max(cap, this.peak * 0.9985);
    const drop = 1 - cap / this.peak;
    if (this.hold > 0) this.hold--;
    if (drop > 0.07 && this.dump > 0.002 && this.hold === 0) {
      const need = Math.sqrt(this.peak / cap) * (this.y + R) - (this.y + R);
      const size = Math.min(this.dump, Math.max(0.02, need * 0.2));
      this.dump -= size;
      this.makerBuy(size, "catch");
      this.mode = "catching";
      this.hold = 1;
    } else if (this.launch > 0.001 && this.ticks % 7 === 0) {
      const size = Math.min(this.launch, (this.budget * (this.opt.share ?? 0.4)) / 34);
      this.launch -= size;
      this.makerBuy(size, "launch");
      this.mode = "buying";
    } else if (
      this.launch <= 0.001 &&
      this.ticks - this.lastBuy > 40 &&
      this.bag > 0 &&
      this.push > 0 &&
      this.ticks % 6 === 0 &&
      drop < 0.01 &&
      this.cash < this.budget
    ) {
      // never sells while it is still buying, or soon after: that would only look like trading
      const tokens = this.bag * 0.05;
      const y2 = afterSell(this.y, tokens);
      const got = (this.y - y2) * (1 - FEE);
      this.y = y2;
      this.bag -= tokens;
      this.dump += got;
      this.marks.push({ i: this.step, kind: "refill", bnb: got });
      this.mode = "refilling";
    } else if (this.ticks % 12 === 0 && this.launch <= 0.001 && drop < 0.06) this.mode = "resting";
    this.withMaker.push(marketCap(this.y));
    this.without.push(marketCap(this.z));
    if (this.withMaker.length > 900) {
      // keep the last 600 points so a page left open stays light
      this.withMaker.splice(0, 300);
      this.without.splice(0, 300);
      this.step -= 300;
      this.base += 300;
      this.marks = this.marks.filter((m) => m.i > 300).map((m) => ({ ...m, i: m.i - 300 }));
    }
  }
}
