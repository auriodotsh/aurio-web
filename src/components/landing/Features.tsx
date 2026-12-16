"use client";
import { useState } from "react";
import { DEFAULT_MIX, FeeMixer } from "@/components/FeeMixer";
import { FloorEditor } from "@/components/app/FloorEditor";
import { Btn } from "@/components/ui";
import { useLang } from "@/lib/i18n";
import { PairBadge } from "@/components/PairBadge";
import { type Extra, type Level, TAX_MAX, TOLL_DAYS, TOLL_MIN } from "@/lib/launch";
import { BNB_PAIR, STABLES, STOCKS } from "@/lib/pairs";
import { earnings } from "@/lib/points";

type Feature = {
  key: string;
  name: string;
  note: string;
  title: string;
  text: string;
  view: React.ReactNode;
  fine?: string;
  extra?: Extra;
  /** where the button leads when it isn't the launch page */
  more?: [href: string, label: string];
};

/** Every launch option in one place: pick a name on the left, the real control shows on the right. */
export function Features() {
  const { t } = useLang();
  const [at, setAt] = useState(0);
  const list: Feature[] = [
    {
      key: "fair",
      name: t("Fair launch", "公平起步"),
      note: t("Every coin", "所有代币"),
      title: t("The same start for everyone", "所有人起点相同"),
      text: t(
        "The first block is reserved for the creator, up to 2% of the supply. From the next block anyone can buy, at most 2% of the supply per wallet until the coin graduates.",
        "首个区块仅限创建者买入，最多为总量的 2%。下一个区块起向所有人开放，代币毕业前每个钱包最多买入总量的 2%。",
      ),
      fine: t(
        "The limit is per wallet: someone with several wallets can get around it, so it doesn't stop bundles. AURIO's Maker, Floor and Burn Wallet contracts are exempt.",
        "上限按钱包计算：拥有多个钱包的人可以绕过，因此无法阻止捆绑买入。AURIO 的 Maker、托底和销毁钱包合约不受此限制。",
      ),
      view: <Blocks />,
    },
    {
      key: "fees",
      name: t("Fee split", "手续费分配"),
      note: t("You decide", "由你设定"),
      title: t("Choose who earns from every trade", "决定每笔交易的收益归谁"),
      text: t(
        "Set a coin fee from 1% to 9.75% and split it between Maker, holders and yourself. You can take up to 30% of it, at most 2.925% of every trade, paid to up to ten wallets. Holders claim their part in the coin's pair, BNB by default. AURIO's 0.25% is on top.",
        "代币手续费可设为 1% 至 9.75%，在 Maker、持币者和你自己之间分配。你最多可得其中的 30%，即最多为每笔交易的 2.925%，可分给最多 10 个钱包。持币者以代币的交易对资产领取自己的份额，默认为 BNB。AURIO 的 0.25% 另外收取。",
      ),
      view: <Split />,
    },
    {
      key: "pairs",
      name: t("Trading pairs", "交易对"),
      note: t("BNB first, more in development", "先支持 BNB，其余开发中"),
      title: t("BNB first, more pairs to come", "先支持 BNB，更多交易对将陆续推出"),
      text: t(
        "BNB is the pair at launch. Stablecoins and tokenized stocks are in development: each opens only once Flap switches it on. In a coin with another pair, fees, holder dividends, Maker and Floor all work in that pair.",
        "上线时的交易对是 BNB。稳定币和代币化股票正在开发中，每种资产都要等 Flap 开放后才可用。对于使用其他配对资产的代币，手续费、持币者分红、Maker 和托底都以该资产计。",
      ),
      extra: "pair",
      view: <Pairs />,
    },
    {
      key: "floor",
      name: t("Floor", "托底"),
      note: t("Optional", "可选"),
      title: t("Buy orders under the price", "价格下方的买单"),
      text: t(
        "Place up to five orders at the market caps you choose. Anyone can place their own orders too.",
        "在你选定的市值位置挂最多 5 个买单。任何人也都可以挂自己的买单。",
      ),
      fine: t("A large or very fast sell can pass an order.", "大额或急速的卖出可能越过买单。"),
      extra: "floor",
      view: <Orders />,
    },
    {
      key: "maker",
      name: t("Market maker", "做市商"),
      note: t("Optional", "可选"),
      title: t("A market maker for your coin", "为你的代币配备做市商"),
      text: t(
        "A team-run market maker: AURIO's keeper decides when it trades. It buys through the launch, aims to buy back about 30% of large sells and sells into rallies to recover BNB. The contracts set how much and at what price, and nobody can withdraw its BNB.",
        "由团队运行的 Maker 做市商，何时交易由 AURIO 的 keeper 决定。它在开盘阶段分批买入，遇到大额卖出时力求买回约 30%，上涨时卖出以收回 BNB。交易数量和价格由合约决定，任何人都无法提取其中的 BNB。",
      ),
      fine: t("Maker can slow a decline but cannot prevent one.", "Maker 可以减缓下跌，但无法阻止下跌。"),
      extra: "maker",
      view: <MakerView />,
    },
    {
      key: "toll",
      name: t("Exit Toll", "离场费"),
      note: t("Optional", "可选"),
      title: t("Free to buy, a fee to sell", "买入免费，卖出收费"),
      text: t(
        "After graduation, buys pay no coin fee and sells pay 1% to 10%. You set the rate and how long it lasts, up to a year.",
        "毕业后，买入免收代币手续费，卖出收取 1% 至 10%。费率和持续时间由你设定，最长一年。",
      ),
      fine: t(
        "Fixed at launch. When it ends, trades on PancakeSwap pay no coin fee.",
        "发射时设定，之后不可更改。到期后，在 PancakeSwap 上交易不再收取代币手续费。",
      ),
      extra: "toll",
      view: <Toll />,
    },
    {
      key: "lock",
      name: t("Creator lock", "创建者锁仓"),
      note: t("Optional", "可选"),
      title: t("Show that you are staying", "表明你会留下来"),
      text: t(
        "Lock your first buy for up to a year in Flap's Token Locker. It can't be claimed back before the date you pick.",
        "将首笔买入锁入 Flap 的 Token Locker，最长一年。在你选定的日期之前无法取回。",
      ),
      extra: "badge",
      view: <Lock />,
    },
    {
      key: "burn",
      name: t("Weekly burn", "每周销毁"),
      note: t("Top ten each week", "每周前十"),
      title: t("Ten coins bought back every week", "每周回购十个代币"),
      text: t(
        "Each week a public contract splits the weekly pot over the ten coins that paid the most into it, by how much each paid in, buys them back and burns them. Nobody picks the coins.",
        "每周，一个公开合约把每周资金池分给注入最多的十个代币，按各自注入金额的比例分配，然后回购并销毁这些代币。没有任何人挑选代币。",
      ),
      fine: t(
        "Funded by 5% of the BNB added to Makers. Per coin, at most 1 BNB an hour and 10 BNB a day.",
        "资金来自存入各 Maker 的 BNB 的 5%。每个代币每小时最多 1 BNB，每天最多 10 BNB。",
      ),
      view: <Ten />,
    },
    {
      key: "points",
      name: t("Points", "积分"),
      note: t("AURIO's own program", "AURIO 自有计划"),
      title: t("Points for traders, callers and creators", "面向交易者、推广者和创建者的积分"),
      text: t(
        "Traders earn points from the fees they pay, and callers from trades made through their link. Creators earn them when a coin graduates, gains holders and keeps trading.",
        "交易者按支付的手续费获得积分，推广者按通过其链接完成的交易获得积分。创建者在代币毕业、持币人数增长、交易持续活跃时获得积分。",
      ),
      fine: t(
        "Discretionary: the AURIO team decides each season's list. Paid in $AURIO bought with AURIO's own 0.25% from coins that failed, never from a coin's fees.",
        "由团队自行决定：每个赛季的名单由 AURIO 团队确定。以 $AURIO 发放，这些 $AURIO 用 AURIO 自己从失败代币收取的 0.25% 买入，绝不来自任何代币的手续费。",
      ),
      more: ["/app/points", t("See how points work", "了解积分规则")],
      view: <Earn />,
    },
  ];
  const now = list[at];
  return (
    <section className="fx tone" data-tone="dark" id="features">
      <div className="wrap">
        <div className="head">
          <h2>{t("Everything a launch needs", "发射所需，一应俱全")}</h2>
          <p>
            {t(
              "Every coin starts under the same fair rules. Its own fees can pay its holders, its creator and a market maker, and AURIO's 0.25% goes back into coins that graduate.",
              "所有代币都按同一套公平规则起步。代币自身的手续费可以分给持币者、创建者和 Maker 做市商，AURIO 收取的 0.25% 会返还给毕业的代币。",
            )}
          </p>
        </div>
        <div className="fx-grid">
          {list.map((f, i) => (
            <button
              key={f.key}
              type="button"
              className="fx-tab"
              style={{ "--n": i } as React.CSSProperties}
              aria-expanded={i === at}
              aria-controls="fx-panel"
              onClick={() => setAt(i)}
            >
              <b>{f.name}</b>
              <span>{f.note}</span>
            </button>
          ))}
          <div className="fx-panel" id="fx-panel" style={{ "--open": at * 2 + 1 } as React.CSSProperties}>
            <div className="fx-words" key={now.key}>
              <h3>{now.title}</h3>
              <p>{now.text}</p>
            </div>
            <div className="fx-view" key={`${now.key}-view`}>
              {now.view}
            </div>
            <div className="fx-foot">
              <p>{now.fine}</p>
              <Btn
                href={now.more?.[0] ?? (now.extra ? `/app/launch?with=${now.extra}` : "/app/launch")}
                kind="ghost"
                size="s"
              >
                {now.more?.[1] ??
                  (now.extra
                    ? t("Add it to a launch", "添加到发射设置")
                    : t("Open the launch page", "打开发射页"))}
              </Btn>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Blocks() {
  const { t } = useLang();
  return (
    <div className="fv-blocks">
      <ol aria-hidden="true">
        <li>2%</li>
        <li>2%</li>
        <li>2%</li>
        <li>2%</li>
        <li />
      </ol>
      <dl>
        <div>
          <dt>{t("First block", "首个区块")}</dt>
          <dd>{t("Creator only", "仅限创建者")}</dd>
        </div>
        <div>
          <dt>{t("Every block after", "之后的区块")}</dt>
          <dd>{t("Anyone, up to 2% per wallet", "所有人，每个钱包最多 2%")}</dd>
        </div>
        <div>
          <dt>16 BNB</dt>
          <dd>{t("PancakeSwap, limit lifted", "进入 PancakeSwap，解除上限")}</dd>
        </div>
      </dl>
    </div>
  );
}

function Split() {
  const [mix, setMix] = useState(DEFAULT_MIX);
  return <FeeMixer mix={mix} onChange={setMix} />;
}

function Pairs() {
  const { t } = useLang();
  const soon = t("In development, opens when Flap switches it on", "开发中，待 Flap 开放后可用");
  const rows = [
    {
      assets: [BNB_PAIR],
      name: "BNB",
      what: t("The default pair", "默认交易对"),
      when: t("At launch", "上线即支持"),
    },
    { assets: STABLES, name: t("Stablecoins", "稳定币"), what: "USD1, USDT", when: soon },
    {
      assets: STOCKS.slice(0, 4),
      name: t("Stocks", "股票"),
      what: STOCKS.slice(0, 6)
        .map((s) => s.ticker)
        .join(", ")
        .concat(t(" and more", " 等")),
      when: t("In development. Not for US persons.", "开发中，不面向美国人士。"),
    },
  ];
  return (
    <ul className="fv-pairs">
      {rows.map((r) => (
        <li key={r.name}>
          <span className="fv-badges">
            {r.assets.map((a) => (
              <PairBadge key={a.ticker} ticker={a.ticker} kind={a.kind} size={36} />
            ))}
          </span>
          <span>
            <b>{r.name}</b>
            <span>{r.what}</span>
          </span>
          <em>{r.when}</em>
        </li>
      ))}
    </ul>
  );
}

function Orders() {
  const [levels, setLevels] = useState<Level[]>([
    { cap: 14, bnb: 0.4 },
    { cap: 23, bnb: 0.8 },
    { cap: 38, bnb: 0.5 },
  ]);
  return <FloorEditor levels={levels} onChange={setLevels} />;
}

/** Where Maker trades along a price line. Filled dots are buys, rings are sells. */
function MakerView() {
  const { t } = useLang();
  return (
    <div className="fv-maker">
      <svg viewBox="0 0 600 210" aria-hidden="true">
        <path
          className="fv-line"
          d="M12 186C50 180 72 158 104 142S170 108 204 92c24-10 40-8 54 10 16 22 26 62 44 60 20-2 28-30 54-42 30-14 52-10 82-34s52-52 84-58 40 8 66 2"
        />
        {[
          [40, 178],
          [76, 157],
          [112, 138],
          [150, 119],
          [302, 162],
          [326, 144],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="6" />
        ))}
        {[
          [470, 58],
          [522, 28],
        ].map(([x, y]) => (
          <circle key={x} className="fv-sell" cx={x} cy={y} r="6" />
        ))}
      </svg>
      <dl>
        <div>
          <dt>{t("At launch", "开盘时")}</dt>
          <dd>{t("Buys in small steps", "分批小额买入")}</dd>
        </div>
        <div>
          <dt>{t("After a large sell", "大额卖出后")}</dt>
          <dd>{t("Buys back about 30%", "买回约 30%")}</dd>
        </div>
        <div>
          <dt>{t("In a rally", "上涨时")}</dt>
          <dd>{t("Sells a little to recover BNB", "少量卖出以收回 BNB")}</dd>
        </div>
      </dl>
    </div>
  );
}

function Toll() {
  const { t } = useLang();
  const [sell, setSell] = useState(5);
  const [days, setDays] = useState(30);
  return (
    <div className="fv-toll">
      <dl>
        <div>
          <dt>{t("Buy fee", "买入费率")}</dt>
          <dd className="num">0%</dd>
        </div>
        <div>
          <dt>{t("Sell fee", "卖出费率")}</dt>
          <dd className="num">{sell}%</dd>
        </div>
      </dl>
      <i className="fv-bar" style={{ "--v": sell / TAX_MAX } as React.CSSProperties} />
      <label>
        <span>{t("Sell fee", "卖出费率")}</span>
        <input
          type="range"
          min={TOLL_MIN}
          max={TAX_MAX}
          step={0.25}
          value={sell}
          style={{ "--p": (sell - TOLL_MIN) / (TAX_MAX - TOLL_MIN) } as React.CSSProperties}
          onChange={(e) => setSell(+e.target.value)}
        />
      </label>
      <div className="chips" role="group" aria-label={t("How long it lasts", "持续时间")}>
        {TOLL_DAYS.map((d) => (
          <button key={d} type="button" aria-pressed={d === days} onClick={() => setDays(d)}>
            {d === 365 ? t("1 year", "1 年") : t(`${d} days`, `${d} 天`)}
          </button>
        ))}
      </div>
    </div>
  );
}

function Lock() {
  const { t } = useLang();
  const [m, setM] = useState(6);
  return (
    <div className="fv-lock">
      <p>
        <b className="num">{m}</b> {t(m === 1 ? "month locked" : "months locked", "个月锁定期")}
      </p>
      <ol aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <li key={i} data-on={i < m} style={{ "--i": i } as React.CSSProperties} />
        ))}
      </ol>
      <div className="chips" role="group" aria-label={t("Lock for", "锁定时长")}>
        {[1, 3, 6, 12].map((v) => (
          <button key={v} type="button" aria-pressed={v === m} onClick={() => setM(v)}>
            {t(`${v} mo`, `${v} 个月`)}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Ten empty places: there is no ranking until coins launch, so no coins are shown in them. */
function Ten() {
  const { t } = useLang();
  return (
    <div className="fv-ten-wrap">
      <ol className="fv-ten" aria-label={t("Ten places each week", "每周十个名额")}>
        {Array.from({ length: 10 }, (_, i) => (
          <li key={i}>
            <span className="fv-slot num">{i + 1}</span>
          </li>
        ))}
      </ol>
      <p className="fv-ten-note">
        {t(
          "Ranked each week by how much each coin paid into the pot. No coins yet.",
          "每周按各代币注入资金池的金额排名。目前还没有代币。",
        )}
      </p>
    </div>
  );
}

function Earn() {
  const { t } = useLang();
  return (
    <ul className="fv-pairs">
      {earnings(t).map((e) => (
        <li key={e.what}>
          <b className="num">{e.points}</b>
          <span>{e.what}</span>
          <em>{e.who}</em>
        </li>
      ))}
    </ul>
  );
}
