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
          "AURIO is the fair, all-in-one launchpad on BNB Chain. Every coin launches under the same fair rules. On top of that, the creator can choose a fee split, a trading pair, buy orders under the price, a market maker, a fee on sells only after graduation and a lock on their own first buy.",
          "AURIO 是 BNB Chain 上公平的一站式发射平台。所有代币遵循相同的公平发射规则。在此基础上，创建者可以设置手续费分配、交易对、价格下方的买单、做市商、毕业后仅对卖出收费，并锁定自己的首笔买入。",
        ),
        t(
          "A coin trades on a bonding curve until it has raised 16 BNB, then graduates to PancakeSwap. If it has not graduated after 30 days, it has failed: buying closes and holders can still sell back to the curve.",
          "代币先在内盘（联合曲线）交易，募集满 16 BNB 后毕业并进入 PancakeSwap。30 天内未毕业即为失败：停止买入，持币者仍可卖回内盘。",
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
            t("At most 2% of the supply per wallet until graduation.", "毕业前，每个钱包最多持有总量的 2%。"),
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
          "The limit counts what each wallet bought, less what it sold back. It is per wallet: one person with several wallets can get past it.",
          "该上限按每个钱包的买入量减去卖回量计算，且按钱包计算：同一人使用多个钱包即可超出。",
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
              "BNB is the default. Stablecoins (USD1, USDT) and tokenized stocks (bStocks) are in development: each opens once Flap switches it on for new coins. A coin's fees, holder dividends, Maker, Floor and buybacks are all in its pair, and every limit written in BNB here is the same value in the pair, at Flap's prices when the coin launched. Stock pairs are closed to US persons. A token's issuer can freeze addresses: if it freezes one of AURIO's contracts, the money in that token inside it waits until the freeze is lifted.",
              "默认使用 BNB。稳定币（USD1、USDT）和代币化股票（bStocks）正在开发中，每种资产待 Flap 为新币开放后可用。代币的手续费、持币者分红、Maker、托底和回购均以其配对资产计，本文中以 BNB 表示的各项限额，按代币发射时 Flap 的价格折算为同等价值的配对资产。股票交易对不面向美国人士。代币发行方可以冻结地址：若冻结了 AURIO 的某个合约，该合约中的这种代币会一直等到解冻。",
            ),
          ],
          [
            t("Creator lock", "创建者锁仓"),
            t(
              "The creator's first buy is locked in Flap's Token Locker for 1, 3, 6 or 12 months, in a separate step after the launch. It can't be claimed back before the date.",
              "创建者的首笔买入在发射后单独一步锁入 Flap 的 Token Locker，为期 1、3、6 或 12 个月，到期前无法取回。",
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
            t("Coin fee", "代币手续费"),
            t(
              "1% to 9.75%, fixed at launch. The creator splits it three ways, also fixed at launch: the creator gets 0% to 30%, holders 0% or 1% to 100%, and Maker the rest. Later the creator can only change which wallets receive the creator's part, up to ten.",
              "1% 至 9.75%，发射时设定且不可更改。创建者将其分为三部分，同样在发射时固定：创建者 0% 至 30%，持币者 0% 或 1% 至 100%，其余归 Maker。此后创建者只能更改接收创建者份额的钱包，最多 10 个。",
            ),
          ],
          [
            t("Holders", "持币者"),
            t(
              "Paid through Flap's own dividend contract for each coin. On the curve, AURIO's fee contract deposits the holders' part there. After graduation, Flap's pool fee pays it directly. Holders claim it as BNB from the coin's page. Flap counts wallets with at least 10,000 coins, 0.001% of the supply.",
              "通过 Flap 为每个代币提供的分红合约发放。内盘阶段由 AURIO 的手续费合约将持币者份额存入其中；毕业后由 Flap 的池子手续费直接支付。持币者在代币页面以 BNB 领取。Flap 只计入持有至少 10,000 枚（总量的 0.001%）的钱包。",
            ),
          ],
          [
            "AURIO",
            t(
              "0.25% on top of the coin fee, on each trade that pays it. If the coin graduates, it goes to the coin's Maker. If the coin fails, it buys $AURIO: half is burned and half goes to AURIO Points. 5% of the BNB added to each Maker funds the weekly burn.",
              "在代币手续费之外另收 0.25%，对每笔支付代币手续费的交易收取。代币毕业后归入该代币的 Maker；代币失败则用于买入 $AURIO，一半销毁，一半归入 AURIO 积分。存入各 Maker 的 BNB 有 5% 用于每周销毁。",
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
          "Maker is a team-run market maker, one per coin. AURIO's keeper decides when it trades. The contracts decide how much and at what price, and nobody can withdraw its BNB. If the keeper is silent for 24 hours, anyone can trigger Maker buys inside the same limits once the coin has graduated. On the curve only the keeper buys.",
          "Maker 是由团队运行的做市商，每个代币一个。何时交易由 AURIO 的 keeper 决定，交易数量和价格由合约决定，任何人都无法提取其中的 BNB。如果 keeper 连续 24 小时没有响应，代币毕业后任何人都可以在相同限制内触发 Maker 买入。内盘阶段只有 keeper 可以买入。",
        ),
        t(
          "The creator funds Maker at launch, in a second transaction after the coin is created. Maker uses part of the BNB for small buys during the launch, at least 150 of them, and holds the rest in reserve. When the price rises, it sells small amounts to recover BNB, only above what it paid.",
          "创建者在代币创建后，通过第二笔交易为 Maker 注入 BNB。Maker 将其中一部分分至少 150 笔用于开盘阶段的小额买入，其余作为储备。价格上涨时，它会少量卖出以回收 BNB，且只在高于买入成本时卖出。",
        ),
        t(
          "When others sell, Maker buys back about 30% of the amount sold. It can spend at most half of its reserve at once, and this limit refills over an hour. After graduation it spends at most 10% of its money in any hour.",
          "当他人卖出时，Maker 会买回约 30% 的卖出量。单次最多动用一半储备，该上限在一小时内逐步恢复。毕业后，任意一小时内最多动用其资金的 10%。",
        ),
        t(
          "Maker never trades with itself and waits at least 10 minutes after a buy before selling. It stops when its BNB runs out. It can slow a decline but cannot prevent one. Its launch buys are public, so people who buy before them can sell into them.",
          "Maker 不会自我交易，买入后至少等待 10 分钟才会卖出。BNB 用完后即停止运行。它可以减缓下跌，但无法阻止下跌。开盘买入是公开的，提前买入的人可以借此卖出。",
        ),
        t(
          "BNB cannot be withdrawn from a Maker by anyone, including AURIO. If a coin fails, its holders can still sell back to the curve, and its Maker's BNB goes to $AURIO buybacks. All of the $AURIO bought with it is burned. Maker waits 30 days before it sells the coins it holds, so holders can sell first.",
          "任何人都无法从 Maker 中提取 BNB，包括 AURIO。如果代币失败，持币者仍可在内盘卖出，Maker 中的 BNB 将用于回购 $AURIO，买入的 $AURIO 全部销毁。Maker 会等待 30 天才卖出所持代币，让持币者先卖。",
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
          "A public contract handles all buybacks and burns. 5% of the BNB that goes into each Maker feeds the weekly pot. The contract itself ranks the coins by how much they put in that week, and once the week is over anyone can split the pot over the top ten, each in proportion to what it put in. It then buys and burns each of them. Nobody picks the coins. Fees from $AURIO are only used to buy and burn $AURIO.",
          "所有回购与销毁均由一个公开合约执行。存入各 Maker 的 BNB 的 5% 进入每周资金池。合约按各代币本周注入的金额自行排名，一周结束后任何人都可以将资金池按注入金额比例分给前十名，再分别买入并销毁。没有任何人挑选代币。$AURIO 产生的手续费仅用于买入并销毁 $AURIO。",
        ),
        t(
          "Per coin, a buyback is at most 0.25 BNB, at least 30 seconds apart, with at most 1 BNB in any hour and 10 BNB in any day. Each is checked against the curve's price at the start of the block, or an on-chain reference price after graduation. AURIO's keeper runs them. If it is silent for 24 hours, anyone can, inside the same limits.",
          "每个代币单笔回购最多 0.25 BNB，间隔至少 30 秒，任意一小时最多 1 BNB，任意一天最多 10 BNB。每笔回购都会对照该区块开始时的内盘价格，或毕业后的链上参考价格进行检查。回购由 AURIO 的 keeper 执行；如果 keeper 连续 24 小时没有响应，任何人都可以在相同限制内执行。",
        ),
        t(
          "If a coin fails, AURIO's 0.25% from it, its Maker's BNB and its Burn Wallet balance go to $AURIO buybacks. Of the $AURIO bought with AURIO's 0.25%, half is burned and half goes to AURIO Points. Everything else bought is burned. The creator's and holders' parts of its fees are paid as usual. A coin paired with something other than BNB can't buy $AURIO, so the same money goes to the next weekly burn of coins with the same pair instead.",
          "代币失败后，AURIO 从中收取的 0.25%、其 Maker 中的 BNB 以及其在销毁钱包中的余额，都将用于回购 $AURIO。用 AURIO 0.25% 买入的 $AURIO 一半销毁、一半归入 AURIO 积分，其余买入的全部销毁。该代币手续费中归创建者和持币者的部分照常支付。非 BNB 交易对的代币无法买入 $AURIO，这部分资金将转入同一配对资产代币的下一次每周销毁。",
        ),
      ],
    },
    {
      id: "points",
      title: t("Points", "积分"),
      body: [
        t(
          "AURIO Points are AURIO's own program, run at the AURIO team's discretion. Points are counted from public trades in seasons of four weeks. They convert to $AURIO. Points do nothing else, and they can't be bought or transferred.",
          "AURIO 积分是 AURIO 自有的计划，由 AURIO 团队自行决定。积分根据公开交易计算，每个赛季为期四周，可兑换为 $AURIO。积分没有其他用途，不可购买或转让。",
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
            t("Callers", "推广者"),
            t(
              "A caller shares a link to a coin. Trades made through the link earn the caller points. The caller's address is written into the buyer's transaction, where anyone can read it.",
              "推广者分享代币链接，通过该链接完成的交易为推广者计积分。推广者的地址会写入买家的交易中，任何人都可以查看。",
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
              "Creators trading their own coin. Coins sold, bought back or sent away within 10 minutes. Selling coins the wallet didn't buy itself. Two wallets passing the same trade back and forth. Contracts, AURIO's own included.",
              "创建者交易自己的代币；10 分钟内卖出、买回或转出的代币；卖出并非由该钱包买入的代币；两个钱包之间反复对倒；以及包括 AURIO 自有合约在内的所有合约。",
            ),
          ],
          [t("Limit", "上限"), t("50,000 points per wallet and season.", "每个钱包每赛季 50,000 分。")],
        ],
        t(
          "Points are paid only in $AURIO bought with AURIO's own 0.25% from coins that failed: half of what it buys is burned, the other half is shared by points. No coin's fees go to Points. One point never converts to more $AURIO than 0.000005 BNB bought on the season's most expensive day, which is half of the fee behind it. What is left over goes to later seasons.",
          "积分只以 AURIO 从失败代币收取的 0.25% 买入的 $AURIO 发放：买入的一半销毁，另一半按积分分配。任何代币的手续费都不会进入积分。每个积分兑换的 $AURIO 不超过 0.000005 BNB 在该赛季价格最高的一天所能买入的数量，即其对应手续费的一半。剩余部分留待后续赛季。",
        ),
        t(
          "Until $AURIO exists, points build up and are kept. After that, each season's list is published in full, opens for claims a day later and stays open for 90 days. Anyone can rebuild the list from the chain and compare it. The team's server counts the points and its keeper posts each list on-chain; in the day before claims open, the team can stop a list that is wrong.",
          "$AURIO 上线前，积分会持续累积并保留。此后，每个赛季的完整名单会先行公布，一天后开放领取，领取期为 90 天。任何人都可以根据链上数据重新计算并核对名单。积分由团队服务器计算，名单由 keeper 发布到链上；开放领取前的一天内，团队可以撤回有误的名单。",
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
          "AURIO's owner is a Safe multisig, not a single key. It can pause the keeper's jobs, replace the keeper's key, name $AURIO once (it counts two days later), take back a wrong points list before it opens, and take price readings. It can't withdraw BNB from a Maker, the Floor or the Burn Wallet.",
          "AURIO 的所有者是 Safe 多签钱包，而非单一私钥。它可以暂停 keeper 的操作，更换 keeper 的密钥，一次性设定 $AURIO（两天后生效），在开放前撤回有误的积分名单，以及读取价格。它无法从 Maker、托底或销毁钱包中提取 BNB。",
        ),
        t(
          "Flap's Guardian can pause AURIO's contracts too, take back a wrong $AURIO name, and take price readings. The owner and the Guardian each lift only their own pause, so neither can undo the other's. Pausing stops the keeper's jobs and the 24-hour fallback below. Trading, Floor fills, claims and taking out Floor orders go on.",
          "Flap 的 Guardian 同样可以暂停 AURIO 的合约、撤回有误的 $AURIO 设定以及读取价格。所有者和 Guardian 只能解除各自设下的暂停，任何一方都无法撤销另一方的暂停。暂停会停止 keeper 的操作以及下文的 24 小时备用机制，交易、托底成交、领取和取回托底买单不受影响。",
        ),
        t(
          "AURIO's keeper runs Maker, Floor and the buybacks with its own key, inside limits each contract sets for itself. If it is silent for 24 hours, anyone can run Maker buys and buybacks once a coin has graduated, inside the same limits. On the curve, Maker buys, buybacks and waking Floor orders stay with the keeper, because a pump in the block before could move the price they are checked against. Maker sells always stay with the keeper. After graduation these trades are checked against a price that only the keeper, the owner or Flap's Guardian can read, so during the keeper's silence they wait for the owner's or the Guardian's reading. A reading quotes the market price, and the reference it sets rises at most 2% an hour.",
          "AURIO 的 keeper 使用自己的密钥运行 Maker、托底和回购，并受各合约自身设定的限制约束。如果 keeper 连续 24 小时没有响应，代币毕业后任何人都可以在相同限制内执行 Maker 买入和回购。内盘阶段的 Maker 买入、回购和激活托底买单仍只能由 keeper 操作，因为前一个区块的拉盘可能影响其参照的价格。Maker 卖出始终只能由 keeper 操作。毕业后，这些交易需对照只有 keeper、所有者或 Flap 的 Guardian 才能读取的价格进行检查，因此在 keeper 无响应期间，需等待所有者或 Guardian 读取价格。读数取自市场价格，由此设定的参考价格每小时最多上涨 2%。",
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
          "Maker, Floor, the Burn Wallet and the fee contracts belong to AURIO and hold their own BNB. Flap does not operate them. Holders' parts wait in Flap's dividend contract for each coin, and creator locks are held by Flap's Token Locker.",
          "Maker、托底、销毁钱包和手续费合约属于 AURIO，各自持有 BNB，不由 Flap 运营。持币者份额存放在 Flap 为每个代币提供的分红合约中，创建者锁仓由 Flap 的 Token Locker 保管。",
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
