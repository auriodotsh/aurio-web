"use client";
import { flapName, flapWhy } from "@/lib/flap";
import { useLang } from "@/lib/i18n";

export function Docs() {
  const { t } = useLang();
  const parts: { id: string; title: string; body: (string | [string, string][])[] }[] = [
    {
      id: "start",
      title: t("Overview", "概述"),
      body: [
        t(
          "AURIO is all-in-one launch infrastructure on BNB Chain. Every coin launches under the same fair rules. On top of that, the creator can choose a fee split, a trading pair, buy orders under the price, a market maker, a fee on sells only after graduation and a lock on their own first buy.",
          "AURIO 是 BNB Chain 上的一站式代币发射平台。所有代币遵循相同的公平发射规则。在此基础上，创建者可以设置手续费分配、交易对、价格下方的买单、做市商、毕业后仅对卖出收费，并锁定自己的首笔买入。",
        ),
        t(
          "A coin trades on a bonding curve until it has raised 16 BNB, then graduates to PancakeSwap. If it has not graduated after 30 days, buying closes and holders can still sell back to the curve.",
          "代币先在内盘（联合曲线）交易，募集满 16 BNB 后毕业并进入 PancakeSwap。30 天内未毕业则停止买入，持币者仍可卖回内盘。",
        ),
      ],
    },
    {
      id: "rules",
      title: t("Fair launch rules", "公平发射规则"),
      body: [
        t(
          "These rules apply to every coin and cannot be disabled by the creator.",
          "以下规则适用于所有代币，创建者无法关闭。",
        ),
        [
          [
            t("First block", "首个区块"),
            t("Only the creator can buy, up to 2% of the supply.", "仅创建者可以买入，最多为总量的 2%。"),
          ],
          [
            t("Wallet limit", "持仓上限"),
            t("2% of the supply per wallet until graduation.", "毕业前，单个钱包最多持有总量的 2%。"),
          ],
          [
            t("Ticker fee", "符号费"),
            t(
              "Reusing a ticker costs 0.2 BNB on the original's first day and 0.1 BNB for the rest of the week. After that it is free. The fee is paid to the Maker of the largest coin with that ticker. A coin that has not reached 0.25 BNB within an hour releases its ticker.",
              "重复使用代币符号：原代币上线首日需支付 0.2 BNB，一周内为 0.1 BNB，之后免费。费用归入使用该符号的市值最大代币的 Maker。上线一小时内资金未达到 0.25 BNB 的代币，将不再占用该符号。",
            ),
          ],
        ],
        t(
          "Limits apply per wallet. They make it harder to accumulate through several wallets but cannot prevent it.",
          "以上限制按钱包计算，只能提高使用多个钱包囤积的难度，无法完全杜绝。",
        ),
        t(
          "AURIO's Maker, Floor and Burn Wallet contracts are exempt from the 2% limit. Their addresses will be listed here when they go live.",
          "AURIO 的 Maker、托底和销毁钱包合约不受 2% 限制，上线后会在此公布合约地址。",
        ),
      ],
    },
    {
      id: "options",
      title: t("Optional features", "可选功能"),
      body: [
        t(
          "The creator chooses these at launch. Each coin's page shows its settings.",
          "由创建者在发射时选择，每个代币的页面都会显示其设置。",
        ),
        [
          [
            t("Floor", "托底"),
            t(
              "Buy orders below the current price, placed by the creator or anyone else. An order becomes active once the price has held above it and never pays more than its price. A sharp drop can pass an order before it fills, and a large sell can exceed the Floor. Unused BNB can be withdrawn by its owner.",
              "低于当前价格的买单，创建者和其他人均可挂单。价格在买单价位之上站稳后买单才会生效，成交价不会高于买单价。急跌时价格可能在成交前越过买单，大额卖出也可能超过托底资金。未使用的 BNB 可由挂单人取回。",
            ),
          ],
          [
            t("Exit Toll", "离场费"),
            t(
              "After graduation, buys pay no coin fee and sells pay a fixed fee of 1% to 10%, AURIO's 0.25% included. The creator sets the fee and how long it lasts, from 7 days to a year. The part above the coin's normal fee goes to Maker. When it ends, trades on PancakeSwap pay no coin fee, so the fee split earns nothing more.",
              "毕业后买入免收代币手续费，卖出按 1% 至 10% 的固定费率收费，已包含 AURIO 的 0.25%。费率和持续时间由创建者设定，可为 7 天至一年。超出代币正常费率的部分归 Maker。到期后，在 PancakeSwap 上交易不再收取代币手续费，手续费分配也不再产生收益。",
            ),
          ],
          [
            t("Pair", "交易对"),
            t(
              "BNB at launch. USD1, USDT and tokenized stocks will follow once Flap supports them for new launches. Stock pairs will not be available to people in the US.",
              "首先支持 BNB。待 Flap 支持新币使用后，将加入 USD1、USDT 和代币化股票。股票交易对不面向美国用户。",
            ),
          ],
          [
            t("Creator lock", "创建者锁仓"),
            t(
              "The creator's first buy is locked for 1, 3, 6 or 12 months.",
              "创建者的首笔买入锁定 1、3、6 或 12 个月。",
            ),
          ],
          [
            t("Takeover", "社区接管"),
            t(
              "If the creator is inactive for 14, 30 or 60 days, holders can vote on who manages the fees. Planned for after launch.",
              "创建者连续 14、30 或 60 天无操作时，持币者可以投票决定由谁管理手续费。计划在上线后推出。",
            ),
          ],
          [t("Perps", "永续合约"), t("Planned. Available after graduation.", "规划中，毕业后开放。")],
        ],
      ],
    },
    {
      id: "fees",
      title: t("Fees", "手续费"),
      body: [
        [
          [
            t("Creator fee", "创建者手续费"),
            t(
              "1% to 9.75%, fixed at launch. Split between Maker, holders, traders, the creator and callers. Holders, traders and callers claim their share from a public list.",
              "1% 至 9.75%，发射时设定且不可更改。在 Maker、持币者、交易者、创建者和推广者之间分配。持币者、交易者和推广者按公开名单领取。",
            ),
          ],
          [
            "AURIO",
            t(
              "0.25% of each trade that pays the coin's fee. If the coin graduates, it is returned to the coin's Maker. If not, it buys $AURIO: half is burned and half is shared by points. 5% of the BNB added to each Maker funds the weekly burn.",
              "对收取代币手续费的每笔交易收取 0.25%。代币毕业后返还至该代币的 Maker；未毕业则用于买入 $AURIO，一半销毁，一半按积分分配。存入各 Maker 的 BNB 有 5% 用于每周销毁。",
            ),
          ],
          [
            "Flap",
            t(
              "About 1% on the curve, set by Flap and fixed when the coin is created.",
              "内盘阶段约 1%，由 Flap 设定，在代币创建时固定。",
            ),
          ],
        ],
      ],
    },
    {
      id: "maker",
      title: t("Market maker", "做市商"),
      body: [
        t(
          "The creator funds Maker at launch, in a second transaction after the coin is created. Maker uses part of the BNB for small buys during the launch and holds the rest in reserve. When the price rises, it sells small amounts to recover BNB.",
          "创建者在代币创建后，通过第二笔交易为 Maker 注入 BNB。Maker 将其中一部分用于开盘阶段的小额买入，其余作为储备。价格上涨时，它会少量卖出以回收 BNB。",
        ),
        t(
          "When others sell, Maker buys back about 30% of the amount sold. It can spend at most half of its reserve at once, and this limit refills over an hour.",
          "当他人卖出时，Maker 会买回约 30% 的卖出量。单次最多动用一半储备，该上限在一小时内逐步恢复。",
        ),
        t(
          "Maker never trades with itself and waits at least 10 minutes after a buy before selling. It stops when its BNB runs out. It can slow a decline but cannot prevent one. Its launch buys are public, so people who buy before them can sell into them.",
          "Maker 不会自我交易，买入后至少等待 10 分钟才会卖出。BNB 用完后即停止运行。它可以减缓下跌，但无法阻止下跌。开盘买入是公开的，提前买入的人可以借此卖出。",
        ),
        t(
          "BNB cannot be withdrawn from a Maker by anyone, including AURIO. If a coin fails to graduate, its holders can still sell back to the curve, and its Maker's BNB buys $AURIO: half is burned and half is shared by points.",
          "任何人都无法从 Maker 中提取 BNB，包括 AURIO。如果代币未能毕业，持币者仍可在内盘卖出，Maker 中的 BNB 则用于买入 $AURIO，一半销毁，一半按积分分配。",
        ),
        t(
          "With Boost enabled, anyone can add BNB to a coin's Maker. This BNB is spent on the coin and is not refundable.",
          "开启注资后，任何人都可以向该代币的 Maker 添加 BNB。这些 BNB 将用于该代币，不予退还。",
        ),
      ],
    },
    {
      id: "burn",
      title: t("Burn Wallet", "销毁钱包"),
      body: [
        t(
          "A public contract handles all buybacks and burns. Each week it selects the ten largest AURIO coins by their price across the full week and announces them a day ahead. It then buys and burns an equal amount of each in BNB terms. Fees from $AURIO are only used to buy and burn $AURIO.",
          "所有回购与销毁均由一个公开合约执行。每周按全周价格选出市值前十的 AURIO 代币，提前一天公布，再以等额 BNB 分别买入并销毁。$AURIO 产生的手续费仅用于买入并销毁 $AURIO。",
        ),
      ],
    },
    {
      id: "points",
      title: t("Points", "积分"),
      body: [
        t(
          "Points are counted from public trades in seasons of four weeks. They convert to $AURIO. Points do nothing else, and they can't be bought or transferred.",
          "积分根据公开交易计算，每个赛季为期四周，可兑换为 $AURIO。积分没有其他用途，不可购买或转让。",
        ),
        [
          [
            t("Traders", "交易者"),
            t(
              "One point for every 0.00001 BNB of AURIO's 0.25% fee, which is 250 points for 1 BNB of trades. Trades that pay no fee earn no points.",
              "每支付 0.00001 BNB 的 AURIO 手续费（0.25%）得 1 分，即每交易 1 BNB 得 250 分。未支付手续费的交易不计积分。",
            ),
          ],
          [
            t("Creators", "创建者"),
            t(
              "2,000 points when a coin graduates. 500, 1,500 and 3,000 at 100, 500 and 1,000 holders. 1,000 for each week with at least 1 BNB of trades by 10 people on all seven days. At most half of the points other people earned on the coin in that season.",
              "代币毕业得 2,000 分；持币人数达到 100、500 和 1,000 时分别得 500、1,500 和 3,000 分；一周内每天均有至少 10 人、合计不少于 1 BNB 的交易，得 1,000 分。最多不超过其他人当季在该代币上所得积分的一半。",
            ),
          ],
          [
            t("No points", "不计积分"),
            t(
              "Creators trading their own coin, coins bought and sold back within 10 minutes, and the trades of AURIO's own contracts.",
              "创建者交易自己的代币、10 分钟内买入又卖出，以及 AURIO 自有合约的交易。",
            ),
          ],
          [
            t("Limit", "上限"),
            t(
              "50,000 points per person and season. Wallets that belong together count as one person: they sell coins the other one sent, trade in the same transaction, or keep taking the other side of each other's trades.",
              "每人每赛季 50,000 分。相互关联的钱包视为同一人，包括：卖出对方转来的代币、在同一笔交易中买卖，或反复互为对手方。",
            ),
          ],
        ],
        t(
          "When a coin doesn't graduate, AURIO's fee from it and its Maker's BNB buy $AURIO. Half is burned, the other half is shared by points. One point never converts to more $AURIO than 0.000005 BNB bought, so trading only to collect points loses BNB. What is left over goes to later seasons.",
          "代币未能毕业时，AURIO 从中收取的手续费及其 Maker 中的 BNB 用于买入 $AURIO，一半销毁，另一半按积分分配。每个积分兑换的 $AURIO 不超过 0.000005 BNB 所能买入的数量，因此仅为赚取积分而交易只会亏损 BNB。剩余部分留待后续赛季。",
        ),
        t(
          "Until $AURIO exists, points build up and are kept. After that, each season's list is published in full, opens for claims a day later and stays open for 90 days. Anyone can rebuild the list from the chain and compare it.",
          "$AURIO 上线前，积分会持续累积并保留。此后，每个赛季的完整名单会先行公布，一天后开放领取，领取期为 90 天。任何人都可以根据链上数据重新计算并核对名单。",
        ),
      ],
    },
    {
      id: "contracts",
      title: t("Contracts", "合约"),
      body: [
        t(
          "AURIO's contracts can't be upgraded. There is no switch to change them later, for AURIO or anyone else. A coin keeps the rules it launched with.",
          "AURIO 的合约不可升级，也没有任何可供日后更改的开关，AURIO 和其他人均无法修改。代币始终沿用发射时的规则。",
        ),
        t(
          "AURIO can pause the program that runs Maker, Floor and the burns, replace its key, set the address of $AURIO once, and stop a wrong payout list before it opens. It can't withdraw BNB from a Maker, the Floor or the Burn Wallet.",
          "AURIO 可以暂停运行 Maker、托底和销毁的程序，更换其密钥，一次性设定 $AURIO 的地址，以及在开放领取前叫停有误的名单。AURIO 无法从 Maker、托底或销毁钱包中提取 BNB。",
        ),
        t(
          "The curve's BNB, the PancakeSwap pool and the token contract come from Flap. Flap runs its own contracts and can update them.",
          "内盘 BNB、PancakeSwap 流动性池和代币合约由 Flap 提供。Flap 运营自己的合约，并可对其进行更新。",
        ),
      ],
    },
    {
      id: "flap",
      title: flapName(t),
      body: [
        `${flapWhy(t)}${t(" Flap also creates the PancakeSwap pool when a coin graduates.", "代币毕业时，PancakeSwap 流动性池也由 Flap 创建。")}`,
        t(
          "AURIO coins trade like any other Flap coin and work with any terminal that supports Flap.",
          "AURIO 代币的交易方式与其他 Flap 代币相同，凡支持 Flap 的交易终端均可使用。",
        ),
        t(
          "Maker, Floor, the Burn Wallet and the fee contracts belong to AURIO and hold their own BNB. Flap does not operate them.",
          "Maker、托底、销毁钱包和手续费合约属于 AURIO，各自持有 BNB，不由 Flap 运营。",
        ),
        t(
          "The buy that graduates a coin also creates its pool, so it uses more gas. The price may differ after graduation.",
          "使代币毕业的那笔买入会同时创建流动性池，因此 Gas 费用更高，毕业后的价格可能有所不同。",
        ),
      ],
    },
    {
      id: "risk",
      title: t("Risk", "风险"),
      body: [
        t(
          "Launches are not open yet, and the contracts have not been audited.",
          "发射尚未开放，合约尚未经过审计。",
        ),
        t(
          "Maker and Floor hold user funds and will open only after a separate review, which may be later than the first launches.",
          "Maker 和托底会持有用户资金，需完成单独审查后才会开放，可能晚于首批代币发射。",
        ),
        t(
          "Most new tokens lose their value. Only use funds you can afford to lose. Nothing here is financial advice.",
          "大多数新代币最终会失去价值，请仅使用你能承受损失的资金。本站内容不构成投资建议。",
        ),
      ],
    },
  ];
  return (
    <div className="docs">
      <nav aria-label={t("On this page", "本页内容")}>
        {parts.map((p) => (
          <a key={p.id} href={`#${p.id}`}>
            {p.title}
          </a>
        ))}
      </nav>
      <article>
        <h1>{t("Docs", "文档")}</h1>
        {parts.map((p) => (
          <section key={p.id} id={p.id}>
            <h2>{p.title}</h2>
            {p.body.map((b, i) =>
              typeof b === "string" ? (
                <p key={i}>{b}</p>
              ) : (
                <dl key={i}>
                  {b.map(([a, c]) => (
                    <div key={a}>
                      <dt>{a}</dt>
                      <dd>{c}</dd>
                    </div>
                  ))}
                </dl>
              ),
            )}
          </section>
        ))}
      </article>
    </div>
  );
}
