import { FLAP_FEE, GRADUATE_BNB, R, K, SUPPLY, afterSell, marketCap, tokensFor } from "./curve";

/**
 * One coin, two worlds. The same made-up trades hit the same curve; only one side has Maker (and a Floor).
 * Maker only trades against other people: it buys at launch, buys back part of a drop, and sells a little into runs.
 * The trades come from a seed, so the same history can be played again with a different budget.
 * Time is compressed: one step stands for STEP seconds.
 */
export const STEP = 8;
const MINUTE = Math.ceil(60 / STEP);
/** Maker's limits, the same as in its contract and the keeper. The launch buys are drawn as fewer, larger ones. */
export const MAKER = {
  /** part of the budget that goes to the weekly burn */
  burn: 0.05,
  /** part of what others sold that it buys back */
  match: 0.3,
  /** how far under the recent average price a sale has to be */
  drop: 0.1,
  /** how long it looks back for those sales, and how long it waits after a buy before selling */
  look: 10 * MINUTE,
  /** part of its reserve it can spend per hour, and the least that allows */
  hourly: 0.5,
  hourlyLeast: 0.1,
  hour: 60 * MINUTE,
  /** it sells only this far over its average cost, and at most this part of what others bought */
  profit: 0.16,
  inflow: 0.22,
};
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
  private launchSize = 0;
  bag = 0;
  spent = 0;
  mode: Mode = "buying";
  private ticks = 0;
  private sells: { at: number; bnb: number }[] = [];
  private seed = 7;
  private average = 0;
  private push = 0;
  private lastBuy = 0;
  private lastSell = 0;
  private cost = 0;
  /** BNB others added since Maker last sold */
  private inflow = 0;
  private hourEnds = 0;
  private hourLeft = 0;
  /** what may still be bought back, for each sale that counts */
  private owed: { until: number; bnb: number }[] = [];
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
    this.launch = budget * (1 - MAKER.burn) * share;
    this.dump = budget * (1 - MAKER.burn) * (1 - share);
    this.launchSize = this.launch / 34;
    this.y = this.z = this.start;
    this.bag = this.spent = this.step = this.push = this.base = this.ticks = 0;
    this.cost = this.inflow = this.hourEnds = this.hourLeft = 0;
    this.lastBuy = this.lastSell = -MAKER.look;
    this.owed = [];
    this.seed = this.seed0;
    this.withMaker = [];
    this.without = [];
    this.marks = [];
    this.orders = (this.opt.floor ?? []).map((l) => ({ ...l, left: l.bnb, armed: false }));
    this.mode = "buying";
    this.average = marketCap(this.y);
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
    this.othersSell(bnb);
    this.marks.push({ i: this.step, kind: "dump", bnb });
  }
  private othersSell(bnb: number) {
    const tokens = tokensFor(Math.max(0, this.z - bnb), Math.min(bnb, this.z));
    const before = this.y;
    this.y = afterSell(this.y, tokens);
    this.z = afterSell(this.z, tokens);
    if (marketCap(this.y) < this.average * (1 - MAKER.drop))
      this.owed.push({ until: this.ticks + MAKER.look, bnb: (before - this.y) * MAKER.match });
  }
  /** what Maker can spend on a buyback now: 30% of the recent sales, inside its hourly limit */
  private buyback() {
    this.owed = this.owed.filter((o) => o.until >= this.ticks && o.bnb > 1e-6);
    if (!this.owed.length || marketCap(this.y) >= this.average * (1 - MAKER.drop)) return 0;
    if (this.ticks >= this.hourEnds) this.hourLeft = Math.max(MAKER.hourlyLeast, this.dump * MAKER.hourly);
    const owed = this.owed.reduce((sum, o) => sum + o.bnb, 0);
    const most = Math.max(0.02, this.dump / 4);
    return Math.min(owed, most, this.hourLeft, this.dump);
  }
  private makerBuy(bnb: number, kind: "launch" | "catch") {
    const got = bnb * (1 - FEE);
    this.bag += tokensFor(this.y, got);
    this.y = Math.min(TOP, this.y + got);
    this.spent += bnb;
    this.cost += bnb;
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
        this.inflow += size * (1 - FEE);
      } else this.othersSell(size);
    }
    if (this.push > 0) this.push--;
    if (this.ticks % 260 === 150) this.push = 46;
    if (this.orders.length) this.floor();
    // Maker
    const cap = marketCap(this.y);
    this.average += (cap - this.average) / MAKER.look;
    const back = this.buyback();
    const ready = this.ticks - this.lastSell >= MINUTE;
    const target = (this.cost / this.bag) * (1 + MAKER.profit);
    if (back > 0.002 && ready) {
      if (this.ticks >= this.hourEnds) this.hourEnds = this.ticks + MAKER.hour;
      this.hourLeft -= back;
      this.dump -= back;
      let used = back;
      for (const o of this.owed) {
        const part = Math.min(o.bnb, used);
        o.bnb -= part;
        used -= part;
      }
      this.makerBuy(back, "catch");
      this.mode = "catching";
    } else if (this.launch > 0.001 && this.ticks % 7 === 0 && ready) {
      const size = Math.min(this.launch, this.launchSize);
      this.launch -= size;
      this.makerBuy(size, "launch");
      this.mode = "buying";
    } else if (
      this.bag > 0 &&
      this.ticks - this.lastBuy >= MAKER.look &&
      ready &&
      this.cash < this.budget * (1 - MAKER.burn) &&
      cap >= this.average &&
      (cap / SUPPLY) * (1 - FEE) >= target
    ) {
      const tokens = Math.min(this.bag / 8, (this.inflow * MAKER.inflow) / (cap / SUPPLY));
      const y2 = afterSell(this.y, tokens);
      const got = (this.y - y2) * (1 - FEE);
      if (got > 0.002) {
        this.y = y2;
        this.cost *= 1 - tokens / this.bag;
        this.bag -= tokens;
        this.dump += got;
        this.inflow = 0;
        this.lastSell = this.ticks;
        this.marks.push({ i: this.step, kind: "refill", bnb: got });
        this.mode = "refilling";
      }
    } else if (this.ticks - Math.max(this.lastBuy, this.lastSell) > 12 && this.launch <= 0.001)
      this.mode = "resting";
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
