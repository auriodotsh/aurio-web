"use client";
import Link from "next/link";
import { CREATOR_MAX } from "@/components/FeeMixer";
import { GRADUATE_BNB } from "@/lib/curve";
import { flapName, flapWhy } from "@/lib/flap";
import { useLang } from "@/lib/i18n";
import { AURIO_FEE, FEE_MAX, FEE_MIN, TAX_MAX, creatorMaxOfTrade } from "@/lib/launch";

type Body = (string | [string, string][])[];
type Part = {
  id: string;
  title: string;
  body: Body;
  faq?: [string, string][];
  more?: [href: string, label: string];
};

/**
 * Everything a trader or creator needs to know, in one place. aurio.sh/docs and the app's Docs tab both show this.
 * Every number here has to match the contracts; the shared ones come from lib/launch and lib/curve.
 */
export function Docs() {
  const { t } = useLang();
  const most = creatorMaxOfTrade;
  const parts: Part[] = [
    {
      id: "status",
      title: t("Status", "当前状态"),
      body: [
        t(
          "AURIO is in its testnet phase. Its contracts run on BNB Testnet only. They are built on Flap's Internal Market, which isn't live on BNB Chain yet, and launches open once it is. Until then this site doesn't launch or trade on any chain: the launch page shows every setting, and pressing Launch sends nothing.",
          "AURIO 目前处于测试网阶段，合约只在 BNB 测试网上运行。合约基于 Flap 的 Internal Market 构建，而 Internal Market 尚未在 BNB Chain 上线，上线后才会开放发射。在此之前，本网站不会在任何链上发射或交易代币：发射页可以查看全部设置，点击“发射”不会发送任何交易。",
        ),
        t(
          "The contracts are in review with Flap's team and have not been audited yet. The numbers here are those of the contracts on testnet today and can still change before mainnet. Once a coin launches, it keeps the rules it launched with.",
          "合约正在由 Flap 团队审查，尚未经过审计。本页数字以目前测试网上的合约为准，主网上线前仍可能调整。代币一旦发射，就会一直沿用发射时的规则。",
        ),
      ],
    },
    {
      id: "overview",
      title: t("Overview", "概述"),
      body: [
        t(
          "AURIO is a launchpad for coins on BNB Chain, built on Flap. Every coin starts under the same fair rules. On top of them, the creator can choose a fee split, buy orders under the price (Floor), a team-run market maker (Maker), a fee on sells only after graduation (Exit Toll) and a lock on their own first buy.",
          "AURIO 是基于 Flap 构建的 BNB Chain 代币发射平台。所有代币都按同一套公平规则起步。在此基础上，创建者还可以选择：手续费分配、挂在价格下方的买单（托底）、由团队运行的 Maker 做市商、毕业后只对卖出收取的费用（离场费），以及对自己首笔买入的锁仓。",
        ),
        t(
          `Every coin has 1 billion tokens. 800 million are sold on a bonding curve. When the curve holds ${GRADUATE_BNB} BNB, the coin graduates: the other 200 million and the ${GRADUATE_BNB} BNB go into a PancakeSwap pool. A coin starts at a market cap of about 5 BNB and graduates at about 80 BNB. A coin that hasn't graduated after 30 days has failed.`,
          `每个代币总量 10 亿枚，其中 8 亿枚在联合曲线（内盘）上出售。内盘资金达到 ${GRADUATE_BNB} BNB 时，代币毕业：其余 2 亿枚代币和这 ${GRADUATE_BNB} BNB 一起注入 PancakeSwap 流动性池。代币起始市值约 5 BNB，毕业时约 80 BNB。30 天后仍未毕业的代币即为失败。`,
        ),
      ],
    },
    {
      id: "fair",
      title: t("Fair start", "公平起步"),
      body: [
        [
          [
            t("First block", "首个区块"),
            t(
              "Only the creator can buy in the block the coin is created in.",
              "在代币创建的那个区块内，只有创建者可以买入。",
            ),
          ],
          [
            t("2% per wallet", "每个钱包 2%"),
            t(
              "Until graduation, a wallet can buy at most 2% of the supply (20 million coins), less what it sold back. This includes the creator's first buy.",
              "毕业前，每个钱包最多买入总量的 2%（2,000 万枚），按买入量减去卖回量计算。创建者的首笔买入也计算在内。",
            ),
          ],
          [
            t("Exempt", "不受限制"),
            t("AURIO's Maker, Floor and Burn Wallet contracts.", "AURIO 的 Maker、托底和销毁钱包合约。"),
          ],
        ],
        t(
          "The 2% limit is per wallet. Someone with several wallets can get around it, and coins can be sent on to other wallets. It doesn't stop bundles, snipers or people with many wallets, and AURIO doesn't claim it does. After graduation there is no limit.",
          "2% 上限按钱包计算。拥有多个钱包的人可以绕过它，代币也可以转到其他钱包。它无法阻止捆绑买入、狙击或多钱包用户，AURIO 也不声称它能做到。毕业后不再有上限。",
        ),
      ],
    },
    {
      id: "fees",
      title: t("Fees and the split", "手续费与分配"),
      body: [
        [
          [
            t("Coin fee", "代币手续费"),
            t(
              `${FEE_MIN}% to ${FEE_MAX}% of every trade, set by the creator at launch and fixed. On the curve it applies to buys and sells. After graduation the pool charges the same for 100 years, Flap's longest, unless the coin has an Exit Toll.`,
              `每笔交易的 ${FEE_MIN}% 至 ${FEE_MAX}%，由创建者在发射时设定，之后不可更改。内盘阶段买入和卖出均收取。毕业后，流动性池按相同费率收取 100 年（Flap 允许的最长期限），设置了离场费的代币除外。`,
            ),
          ],
          [
            "AURIO",
            t(
              `${AURIO_FEE}% on top of the coin fee, so the coin and AURIO together take at most ${TAX_MAX}% of a trade. It waits in the coin's fee contract: if the coin graduates, it goes to the coin's Maker; if the coin fails, see "Failed coins".`,
              `在代币手续费之外另收 ${AURIO_FEE}%，因此代币手续费与 AURIO 合计最多占每笔交易的 ${TAX_MAX}%。这部分先留在该代币的手续费合约中：代币毕业后，转入该代币的 Maker；代币失败时的去向见“失败代币”。`,
            ),
          ],
          [
            "Flap",
            t(
              "Flap takes its own fee on the curve. Flap sets it, and it isn't final yet. The launch page assumes about 1%.",
              "Flap 在内盘阶段另收自己的手续费，费率由 Flap 设定，目前尚未最终确定。发射页按约 1% 估算。",
            ),
          ],
        ],
        t(
          "The creator splits the coin fee three ways at launch. The split can't change later.",
          "创建者在发射时把代币手续费分成三份，之后不可更改。",
        ),
        [
          [
            t("Creator", "创建者"),
            t(
              `0% to ${CREATOR_MAX}% of the coin fee, paid to up to ten wallets. Later the creator can change which wallets get it, not how much. At the highest fee, ${FEE_MAX}%, ${CREATOR_MAX}% is ${most}% of every trade; at a 3% fee it is 0.9%. The launch page shows the creator's part as a share of every trade.`,
              `代币手续费的 0% 至 ${CREATOR_MAX}%，最多可分给 10 个钱包。之后创建者只能更换接收钱包，不能更改比例。在最高费率 ${FEE_MAX}% 下，${CREATOR_MAX}% 相当于每笔交易的 ${most}%；费率为 3% 时为 0.9%。发射页会以每笔交易的百分比显示创建者份额。`,
            ),
          ],
          [
            t("Holders", "持币者"),
            t(
              "0%, or 1% to 100%. Paid through Flap's own dividend contract for the coin, in the coin's pair (BNB by default), and claimed there. Flap counts wallets with at least 10,000 coins, 0.001% of the supply.",
              "0%，或 1% 至 100%。通过 Flap 为该代币提供的分红合约发放，以代币的配对资产计（默认为 BNB），并在该合约中领取。Flap 只统计持有至少 10,000 枚（总量的 0.001%）的钱包。",
            ),
          ],
          [
            "Maker",
            t(
              "The rest. Without Maker, the rest goes to holders.",
              "剩余部分。不开启 Maker 时，剩余部分归持币者。",
            ),
          ],
        ],
      ],
    },
    {
      id: "maker",
      title: t("Maker", "Maker 做市商"),
      body: [
        t(
          "Maker is a team-run market maker, one per coin. AURIO's keeper, a server run by the AURIO team, decides when it trades. The contracts decide how much and at what price. Nobody can withdraw its money: not AURIO, not the creator.",
          "Maker 是由团队运行的做市商，每个代币各有一个。何时交易由 AURIO 的 keeper（AURIO 团队运行的服务器）决定，交易多少、以什么价格交易由合约决定。任何人都无法提取其中的资金，AURIO 和创建者也不行。",
        ),
        t(
          "Its money comes from the creator at launch (a second transaction after the coin is created), from its part of the fee and, with Boost on, from anyone who adds to it. 5% of everything that goes in is sent to the weekly burn pot. Money put into Maker can't be taken back.",
          "资金来源包括：创建者在发射时注入的资金（代币创建后的第二笔交易）、手续费中归 Maker 的份额，以及开启“注资”后任何人追加的资金。所有注入资金的 5% 转入每周销毁资金池。存入 Maker 的资金无法取回。",
        ),
        [
          [
            t("At launch", "开盘时"),
            t(
              "Buys the start in small buys, one every 3, 6 or 12 seconds, at the creator's pace: at least 150 of them, or fewer when that money is under 0.3 BNB, because no buy is smaller than 0.002 BNB. The creator picks how much of Maker's money is for this; the rest waits for sells.",
              "开盘阶段按创建者选择的节奏分批小额买入，每 3、6 或 12 秒一笔，至少 150 笔；由于单笔买入不低于 0.002 BNB，这部分资金少于 0.3 BNB 时笔数会更少。Maker 资金中有多少用于开盘买入由创建者决定，其余留着承接卖出。",
            ),
          ],
          [
            t("After a drop", "下跌后"),
            t(
              "The keeper aims to buy back about 30% of what others sold in a drop. Each buy uses at most a quarter of the reserve, and at most about half of it in any hour.",
              "keeper 的目标是买回下跌中他人卖出量的约 30%。每笔买入最多动用储备的四分之一，任意一小时内最多约一半。",
            ),
          ],
          [
            t("In a rally", "上涨时"),
            t(
              "Sells small amounts to get its money back: only 10% or more above what it paid, only while it holds less money than was put in, and on the curve at most a quarter of what others bought since its last sale.",
              "少量卖出以收回资金：只在价格比买入成本高出至少 10% 时卖出，只在所持资金少于注入资金时卖出；内盘阶段，每次最多卖出自上次卖出以来他人买入量的四分之一。",
            ),
          ],
          [
            t("After graduation", "毕业后"),
            t(
              "Buys use at most 10% of its money in any hour. Each sell is at most 2% of its coins, and at most 10% in any hour.",
              "任意一小时内，买入最多动用其资金的 10%。每次卖出最多为所持代币的 2%，任意一小时内最多 10%。",
            ),
          ],
          [
            t("Timing", "时间限制"),
            t(
              "One trade a block. No sell for 10 minutes after a buy, no buy for 1 minute after a sell, so it never trades with itself.",
              "每个区块最多一笔交易。买入后 10 分钟内不卖出，卖出后 1 分钟内不买入，因此不会自买自卖。",
            ),
          ],
        ],
        t(
          "Maker can slow a fall, not stop it. Its launch buys can be seen coming, so people who buy before them can sell into them, and someone can pump a coin and sell part of it into Maker. The limits keep that small. They don't make it impossible.",
          "Maker 可以减缓下跌，但无法阻止下跌。开盘买入可以被提前预判，抢先买入的人可以把代币卖给这些买单；也有人可能先拉盘，再把部分代币卖给 Maker。上述限制能把这类影响控制在较小范围，但无法完全杜绝。",
        ),
      ],
    },
    {
      id: "floor",
      title: t("Floor", "托底"),
      body: [
        t(
          "Floor orders are buy orders under the price. The creator can place up to five at launch, and anyone can place their own at any time. Each owner can move an order or take back its unfilled part whenever they like. The smallest order is 0.005 BNB.",
          "托底买单是挂在价格下方的买单。创建者可以在发射时挂最多 5 个，任何人也可以随时挂自己的托底买单。挂单人可以随时调整买单价格，或取回未成交部分。单个买单最低 0.005 BNB。",
        ),
        t(
          "An order never pays more than its price, fees included. An order above the current price sleeps until the price has held above it, so a creator can set orders for prices the coin hasn't reached yet. On the curve AURIO's keeper wakes them; on the pool anyone can. Anyone can fill orders that are awake.",
          "买单支付的价格（含手续费）绝不会高于挂单价。高于当前价格的买单会先休眠，直到价格在其上方站稳，因此创建者可以为代币尚未达到的价位提前挂单。内盘阶段由 AURIO 的 keeper 唤醒；流动性池阶段，任何人都可以唤醒。已唤醒的买单，任何人都可以撮合成交。",
        ),
        t(
          "A fast drop can pass an order before a fill lands, and a sell bigger than the money in the Floor goes through it. Before graduation the 2% limit still applies: coins over it wait in the Floor until the coin graduates or fails, and earn holder dividends for their order meanwhile.",
          "急跌时，价格可能在成交前就越过买单；超过托底资金的大额卖出也会直接穿过托底。毕业前 2% 上限仍然有效：超出上限的代币会留在托底合约中，直到代币毕业或失败，其间为对应买单赚取持币者分红。",
        ),
      ],
    },
    {
      id: "toll",
      title: t("Exit Toll", "离场费"),
      body: [
        t(
          `An optional fee on sells after graduation. While it lasts, buys on PancakeSwap pay no fee and sells pay a fixed 1% to ${TAX_MAX}% in total, AURIO's ${AURIO_FEE}% included. The part above the coin fee and AURIO's ${AURIO_FEE}% goes to Maker, so the Exit Toll needs Maker.`,
          `毕业后对卖出收取的可选费用。生效期间，在 PancakeSwap 买入不收手续费，卖出按 1% 至 ${TAX_MAX}% 的固定总费率收取，已含 AURIO 的 ${AURIO_FEE}%。超出代币手续费和 AURIO ${AURIO_FEE}% 的部分归 Maker，因此离场费必须搭配 Maker 使用。`,
        ),
        t(
          "The creator sets the rate and how long it lasts at launch: 7, 30 or 90 days, or a year (the contracts allow 2 to 365 days). When it ends, trades on the pool pay no fee at all, so the fee split earns nothing more. Before graduation the normal coin fee applies.",
          "费率和持续时间由创建者在发射时设定，持续时间可选 7 天、30 天、90 天或一年（合约允许 2 至 365 天）。到期后，在流动性池交易完全不收手续费，手续费分配也就不再有收入。毕业前按正常的代币手续费收取。",
        ),
      ],
    },
    {
      id: "lock",
      title: t("Creator lock", "创建者锁仓"),
      body: [
        t(
          "The creator can lock their first buy in Flap's Token Locker for 1, 3, 6 or 12 months, in a separate step after the launch. It can't be taken out before the date.",
          "发射后，创建者可以另行操作，将首笔买入锁入 Flap 的 Token Locker，期限为 1、3、6 或 12 个月，到期前无法取出。",
        ),
      ],
    },
    {
      id: "copy",
      title: t("Copy fine", "仿盘费"),
      body: [
        t(
          "A ticker belongs to its first coin. Using it again costs 0.2 BNB while that coin is under a day old and 0.1 BNB until it is a week old. After that it is free. The fine is in BNB for every pair, and the new coin is marked as a copy. Tickers that look the same count as one: case, spaces, signs and look-alike letters don't make a new ticker.",
          "代币符号归首个使用它的代币所有。原代币上线不足一天时，重复使用该符号需支付 0.2 BNB；上线满一天、不足一周时为 0.1 BNB；之后免费。无论配对资产是什么，仿盘费都以 BNB 支付，新代币会被标记为仿盘。看起来相同的代币符号视为同一个：大小写、空格、特殊字符和形近字母都不会让它变成新的代币符号。",
        ),
        t(
          "The fine goes to the Maker of the biggest coin with that ticker by market cap, or to next week's BNB burn pot if that coin isn't paired with BNB. A coin whose curve hasn't held 0.25 BNB an hour after launch gives its ticker up, so empty coins can't hold one.",
          "仿盘费归该代币符号下市值最大代币的 Maker；若该代币不是与 BNB 配对，则转入下周的 BNB 销毁资金池。上线一小时后，内盘资金从未达到过 0.25 BNB 的代币会失去该代币符号，因此空代币无法占用代币符号。",
        ),
      ],
    },
    {
      id: "graduation",
      title: t("Graduation", "毕业"),
      body: [
        t(
          `A coin graduates when its curve holds ${GRADUATE_BNB} BNB, or the same value in its pair. The buy that reaches it takes the coins left and creates the PancakeSwap pool, so it uses more gas. Flap creates the pool with the other 200 million coins and the ${GRADUATE_BNB} BNB, and it opens at the curve's last price.`,
          `内盘资金达到 ${GRADUATE_BNB} BNB（或等值的配对资产）时，代币毕业。触发毕业的那笔买入会买走内盘剩余的代币并创建 PancakeSwap 流动性池，因此消耗的 Gas 更多。Flap 用其余 2 亿枚代币和 ${GRADUATE_BNB} BNB 创建流动性池，开盘价即内盘的最后价格。`,
        ),
        t(
          `From then on there is no 2% limit, AURIO's ${AURIO_FEE}% that waited goes to the coin's Maker, and fees come from the pool: the coin fee and AURIO's ${AURIO_FEE}%, or the Exit Toll.`,
          `此后不再有 2% 上限，之前暂存的 AURIO ${AURIO_FEE}% 转入该代币的 Maker，手续费改由流动性池收取：代币手续费加 AURIO 的 ${AURIO_FEE}%，或离场费。`,
        ),
      ],
    },
    {
      id: "burn",
      title: t("Burn Wallet and the weekly ten", "销毁钱包与每周十强"),
      body: [
        t(
          "One public contract runs every buyback and burn. It has no withdraw: its money can only buy coins, and the coins go to a burn address in the same transaction.",
          "所有回购与销毁都由一个公开合约执行。它没有提取功能：其中的资金只能用于买入代币，买入的代币在同一笔交易中转入销毁地址。",
        ),
        t(
          "Each pair has a weekly pot, filled with 5% of what goes into its coins' Makers. When a week is over, anyone can split the pot over the ten coins whose Makers put the most into it that week, each in proportion to what it put in. The contract keeps that ranking itself; nobody picks the coins. A coin that failed since is left out, and a failed coin gets no place in the ten. No coin gets more than ten times what it put in; the rest waits for the coming weeks.",
          "每种配对资产各有一个每周资金池：与该资产配对的代币，其 Maker 收到的资金有 5% 进入这个资金池。一周结束后，任何人都可以把资金池分给当周 Maker 注入最多的十个代币，按各自注入金额的比例分配。排名由合约自行记录，没有任何人挑选代币。之后失败的代币不参与分配，失败的代币也不会进入前十。每个代币最多分得其注入金额的十倍，其余部分留到之后几周。",
        ),
        t(
          "Each coin's part buys that coin back and burns it: at most 0.25 BNB a buy, 30 seconds apart, 1 BNB in any hour and 10 BNB in any day, per coin. AURIO's keeper runs the buys. If it is silent for 24 hours, anyone can, for coins that have graduated.",
          "每个代币分得的资金用于回购并销毁该代币：每个代币单笔最多 0.25 BNB，每笔间隔至少 30 秒，任意一小时最多 1 BNB，任意一天最多 10 BNB。回购由 AURIO 的 keeper 执行；如果 keeper 连续 24 小时没有响应，任何人都可以为已毕业的代币执行回购。",
        ),
      ],
    },
    {
      id: "failed",
      title: t("Failed coins", "失败代币"),
      body: [
        t(
          `A coin that hasn't reached ${GRADUATE_BNB} BNB after 30 days has failed. Buying closes; holders can still sell back to the curve. The creator's and holders' parts of its fees are paid as usual.`,
          `30 天后仍未达到 ${GRADUATE_BNB} BNB 的代币即为失败。买入关闭，持币者仍可卖回内盘。其手续费中归创建者和持币者的部分照常支付。`,
        ),
        t(
          `For a coin paired with BNB, the rest goes to $AURIO buybacks. AURIO's ${AURIO_FEE}% from the coin buys $AURIO: half is burned, half goes to Points. Its Maker's money, what Maker's coins later sell for and its Burn Wallet pot buy $AURIO that is all burned. Maker waits 30 days before it sells its coins, so holders can sell first.`,
          `对于与 BNB 配对的代币，其余部分用于回购 $AURIO。AURIO 从该代币收取的 ${AURIO_FEE}% 用于买入 $AURIO，一半销毁，一半归入积分。其 Maker 中的资金、Maker 所持代币日后卖出所得，以及该代币在销毁钱包中的资金，都用于买入 $AURIO 并全部销毁。Maker 会先等 30 天再卖出所持代币，让持币者先卖。`,
        ),
        t(
          "A coin paired with another token can't buy $AURIO. The same money goes to the next weekly burn of coins with the same pair, and none of it reaches Points. $AURIO doesn't exist yet; until it does, money for it waits in the Burn Wallet.",
          "与其他资产配对的代币无法买入 $AURIO，这部分资金会转入相同配对资产代币的下一次每周销毁，不会进入积分。$AURIO 尚未发行，在此之前，用于 $AURIO 的资金会留在销毁钱包中。",
        ),
      ],
    },
    {
      id: "points",
      title: t("Points", "积分"),
      body: [
        t(
          "AURIO Points are AURIO's own program, and they are discretionary: the AURIO team's server counts them from public trades, the team decides each season's list, and its keeper posts the list on-chain. Seasons last four weeks. Points can't be bought or sent, and they can turn out to be worth nothing.",
          "AURIO 积分是 AURIO 自己的计划，由团队自行决定：AURIO 团队的服务器根据公开交易统计积分，团队决定每个赛季的名单，再由其 keeper 发布到链上。每个赛季为期四周。积分不可购买或转让，最终也可能没有任何价值。",
        ),
        [
          [
            t("Traders", "交易者"),
            t(
              `One point for every 0.00001 BNB of AURIO's ${AURIO_FEE}% fee, which is 250 points for 1 BNB of trades. Trades that don't pay it earn nothing.`,
              `每支付 0.00001 BNB 的 AURIO 手续费（${AURIO_FEE}%）得 1 分，即每交易 1 BNB 得 250 分。未支付该手续费的交易不计积分。`,
            ),
          ],
          [
            t("Callers", "推广者"),
            t(
              "A buy made through a caller's link gives the caller a quarter of the points the buyer earned for it. Never for a wallet's own link. The caller's address is written into the buyer's transaction, where anyone can read it.",
              "通过推广者链接完成的买入，推广者可获得买家因此所得积分的四分之一。钱包使用自己的链接不计。推广者的地址会写入买家的交易，任何人都可以查看。",
            ),
          ],
          [
            t("Creators", "创建者"),
            t(
              "2,000 points when a coin graduates. 500, 1,500 and 3,000 at 100, 500 and 1,000 holders. 1,000 for each week in which, on every one of the seven days, the coin trades at least 1 BNB with at least 10 traders. At most half of what other people earned on the coin that season.",
              "代币毕业得 2,000 分；持币人数达到 100、500、1,000 时，分别得 500、1,500、3,000 分；一周七天里每天都有至少 10 人交易、当天交易额至少 1 BNB，该周得 1,000 分。最多为其他人当季在该代币上所得积分的一半。",
            ),
          ],
          [
            t("No points", "不计积分"),
            t(
              "A creator trading their own coin. Coins sold, bought back or sent away within 10 minutes. Selling coins the wallet didn't buy itself. Two wallets passing the same trade back and forth. Contracts, AURIO's own included.",
              "创建者交易自己的代币；10 分钟内卖出、买回或转出的代币；卖出并非该钱包自己买入的代币；两个钱包之间来回对倒同一笔交易；以及所有合约，包括 AURIO 自己的合约。",
            ),
          ],
          [
            t("Limit", "上限"),
            t(
              "50,000 points per wallet and season, points as a caller included.",
              "每个钱包每赛季最多 50,000 分，含作为推广者所得的积分。",
            ),
          ],
        ],
        t(
          `Points are paid only in $AURIO bought with AURIO's own ${AURIO_FEE}% from BNB coins that failed: half of what it buys is burned, the other half is shared by points. No coin's fees go to Points. One point never turns into more $AURIO than 0.000005 BNB bought on the season's most expensive day. What isn't used waits for later seasons.`,
          `积分只以 $AURIO 发放，这些 $AURIO 只用 AURIO 从失败的 BNB 代币收取的 ${AURIO_FEE}% 买入：买入的一半销毁，另一半按积分分配。任何代币的手续费都不会进入积分。每 1 积分兑换的 $AURIO，不会超过在该赛季价格最高的那一天用 0.000005 BNB 能买到的数量。未用完的部分留给后续赛季。`,
        ),
        t(
          "Until $AURIO exists, points are kept. After that, each season's full list is published, claims open a day later and stay open for 90 days. In that first day the team can stop a list that is wrong. Anyone can rebuild a list from the chain and compare.",
          "$AURIO 发行前，积分会一直保留。发行后，每个赛季的完整名单会先公布，一天后开放领取，领取期为 90 天。在开放领取前的这一天里，团队可以撤回有误的名单。任何人都可以根据链上数据重建名单并核对。",
        ),
      ],
    },
    {
      id: "pairs",
      title: t("Pairs", "交易对"),
      body: [
        t(
          "BNB is the default and the only pair at launch. Stablecoins (USD1, USDT) and tokenized stocks (bStocks) are in development: each opens only once Flap switches that token on for its Internal Market, and none is switched on yet, on testnet or mainnet.",
          "BNB 是默认交易对，也是上线时唯一的交易对。稳定币（USD1、USDT）和代币化股票（bStocks）正在开发中：每种资产都要等 Flap 在自己的 Internal Market 中开放该资产后才可用，目前测试网和主网都尚未开放任何一种。",
        ),
        t(
          "In a coin with another pair, fees, holder dividends, Maker, Floor and buybacks are all in that token, and every limit written here in BNB is the same value in it, at Flap's prices when the coin launched. Copy fines stay in BNB.",
          "使用其他配对资产的代币，其手续费、持币者分红、Maker、托底和回购都以该资产计；本文中以 BNB 标注的各项限额，按代币发射时 Flap 的价格折算为等值的该资产。仿盘费仍以 BNB 支付。",
        ),
        t(
          "Stock pairs are closed to US persons. A token's issuer can freeze addresses: if it freezes one of AURIO's contracts, the money in that token inside it waits until the freeze is lifted.",
          "股票交易对不面向美国人士。代币发行方可以冻结地址：如果发行方冻结了 AURIO 的某个合约，该合约中的这种代币会一直留在其中，直到冻结解除。",
        ),
      ],
    },
    {
      id: "safety",
      title: t("Safety and control", "安全与权限"),
      body: [
        [
          [
            t("No upgrades", "不可升级"),
            t(
              "No AURIO contract can be upgraded, and there is no switch to change a coin after launch. Fixing a bug means a new factory; coins made before keep their rules.",
              "AURIO 的合约均不可升级，也没有任何开关可以在发射后更改代币。修复问题需要部署新的工厂合约，此前发射的代币沿用原有规则。",
            ),
          ],
          [
            t("Owner", "所有者"),
            t(
              "A Safe multisig, not a single key: on BNB Chain the contracts refuse a plain key. It can pause, replace the keeper's key, name $AURIO once (it counts two days later), stop a wrong points list and take price readings. It can't move money out of Maker, the Floor, the Burn Wallet or the fee contracts. On testnet it is a Safe of two test keys; the mainnet Safe is planned with fresh keys, at least 2 of 3.",
              "Safe 多签钱包，而非单一私钥：在 BNB Chain 上，合约不接受普通私钥作为所有者。它可以暂停合约、更换 keeper 的密钥、一次性指定 $AURIO（两天后生效）、撤回有误的积分名单，以及读取价格。它无法从 Maker、托底、销毁钱包或手续费合约中转出资金。测试网上是由两个测试密钥组成的 Safe；主网 Safe 计划使用全新密钥，至少为 2/3 多签。",
            ),
          ],
          [
            t("Flap's Guardian", "Flap 的 Guardian"),
            t(
              "Can pause AURIO's contracts too, take back a wrong $AURIO name and take price readings. The owner and the Guardian each lift only their own pause, so neither can undo the other's.",
              "同样可以暂停 AURIO 的合约、撤回错误指定的 $AURIO，以及读取价格。所有者和 Guardian 只能解除各自设下的暂停，任何一方都无法撤销另一方的暂停。",
            ),
          ],
          [
            t("Pause", "暂停"),
            t(
              "Stops the keeper's jobs and the fallback below. Trading, Floor fills and cancels, and claims go on.",
              "暂停会停止 keeper 的操作和下文的备用机制。交易、托底买单的成交与撤单，以及各项领取都照常进行。",
            ),
          ],
          [
            t("Keeper", "Keeper"),
            t(
              "The AURIO team's server, with its own key. It runs Maker, buybacks, waking Floor orders on the curve, price readings and points lists, inside the limits each contract sets. It can't withdraw anything.",
              "AURIO 团队运行的服务器，有自己的密钥。它在各合约设定的限制内负责运行 Maker、执行回购、唤醒内盘上的托底买单、读取价格和发布积分名单。它无法提取任何资金。",
            ),
          ],
          [
            t("24-hour fallback", "24 小时备用机制"),
            t(
              "If the keeper is silent for 24 hours, anyone can run Maker buys and buybacks for coins that have graduated, and $AURIO buybacks, inside the same limits. On the curve these stay with the keeper, and Maker sells always do. During the silence, trades on a pool wait for a price reading from the owner or the Guardian.",
              "如果 keeper 连续 24 小时没有响应，任何人都可以在相同限制内，为已毕业的代币执行 Maker 买入和回购，以及执行 $AURIO 回购。内盘阶段这些操作仍只能由 keeper 执行，Maker 卖出则始终只能由 keeper 执行。在此期间，流动性池上的交易需要等待所有者或 Guardian 读取价格。",
            ),
          ],
          [
            t("Price checks", "价格检查"),
            t(
              "AURIO's own trades are checked against a price they can't move: on the curve the price at the start of the block, after graduation the PriceGuard. Its reference follows the middle of the last three readings and moves at most 2% an hour in the direction that would hurt AURIO. A trade may be at most 5% off it.",
              "AURIO 自己的交易都会对照一个它无法影响的价格进行检查：内盘阶段是区块开始时的价格，毕业后是 PriceGuard。PriceGuard 的参考价跟随最近三次读数的中间值，在对 AURIO 不利的方向上每小时最多变动 2%。交易价格与参考价的偏离不得超过 5%。",
            ),
          ],
        ],
      ],
    },
    {
      id: "flap",
      title: flapName(t),
      body: [
        `${flapWhy(t)}${t(" Flap also creates the PancakeSwap pool when a coin graduates. Those are Flap's contracts, run by Flap, and Flap can update them.", "代币毕业时，PancakeSwap 流动性池也由 Flap 创建。这些都是 Flap 的合约，由 Flap 运营，Flap 可以更新它们。")}`,
        t(
          "Maker, Floor, the Burn Wallet and the fee contracts belong to AURIO and hold their own money. Flap doesn't run them. Holders' parts wait in Flap's dividend contract for each coin, and creator locks are held by Flap's Token Locker. AURIO is a separate project from Flap.",
          "Maker、托底、销毁钱包和手续费合约属于 AURIO，各自持有自己的资金，不由 Flap 运营。持币者的份额存放在 Flap 为每个代币提供的分红合约中，创建者锁仓由 Flap 的 Token Locker 保管。AURIO 是独立于 Flap 的项目。",
        ),
      ],
    },
    {
      id: "risk",
      title: t("Risk", "风险"),
      body: [
        t(
          "The contracts are not audited yet and run on testnet only. Maker and Floor hold user money and open only after a separate review, which may be later than the first launches.",
          "合约尚未经过审计，目前仅在测试网运行。Maker 和托底会持有用户资金，需通过单独审查后才会开放，时间可能晚于首批代币发射。",
        ),
        t(
          "On the curve, Maker's buys and buybacks are checked only against the price at the start of the block, so they rely on the keeper not buying into a pump. A stolen keeper key could pump a coin and make its Maker buy into it until the owner or Flap's Guardian pauses.",
          "内盘阶段，Maker 的买入和回购只对照区块开始时的价格进行检查，因此要依靠 keeper 不在拉盘时买入。如果 keeper 的密钥被盗，攻击者可能拉高某个代币，并让其 Maker 跟着买入，直到所有者或 Flap 的 Guardian 暂停合约。",
        ),
        t(
          "Most new coins lose most or all of their value. Points are discretionary and may be worth nothing. Only use money you can afford to lose. Nothing here is financial advice.",
          "大多数新代币最终会损失大部分甚至全部价值。积分由团队自行决定，可能没有任何价值。请只使用你能承受损失的资金。本站内容均不构成投资建议。",
        ),
      ],
      more: ["/risk", t("All the risks on one page", "查看完整风险提示")],
    },
    {
      id: "faq",
      title: t("FAQ", "常见问题"),
      body: [],
      faq: [
        [
          t("Can I launch a coin today?", "现在可以发射代币吗？"),
          t(
            "No. AURIO is in its testnet phase. Launches open once Flap's Internal Market is live on BNB Chain and AURIO's contracts are on mainnet. You can already try every setting on the launch page; pressing Launch sends nothing.",
            "不可以。AURIO 仍处于测试网阶段，要等 Flap 的 Internal Market 在 BNB Chain 上线、AURIO 合约部署到主网后才会开放发射。你现在已经可以在发射页试用所有设置，点击“发射”不会发送任何交易。",
          ),
        ],
        [
          t("Are the contracts audited?", "合约经过审计了吗？"),
          t(
            "Not yet. They are in review with Flap's team and have not been audited. Don't treat them as safe because they are public.",
            "还没有。合约正在由 Flap 团队审查，尚未经过审计。不要因为合约公开就认为它们是安全的。",
          ),
        ],
        [
          t("Does the 2% limit stop bundles and snipers?", "2% 上限能阻止捆绑买入和狙击吗？"),
          t(
            "No. It counts per wallet, so someone with many wallets can get around it. It keeps any one wallet from buying more than 2% before graduation, nothing more.",
            "不能。它按钱包计算，拥有多个钱包的人可以绕过。它只能让单个钱包在毕业前买入不超过 2%，仅此而已。",
          ),
        ],
        [
          t("How much can a creator earn from fees?", "创建者最多能从手续费中获得多少？"),
          t(
            `At most ${CREATOR_MAX}% of the coin fee. At the highest fee, ${FEE_MAX}%, that is ${most}% of every trade. At a 3% fee it is 0.9%. The split is fixed at launch and shown on the launch page.`,
            `最多为代币手续费的 ${CREATOR_MAX}%。在最高费率 ${FEE_MAX}% 下，相当于每笔交易的 ${most}%；费率为 3% 时为 0.9%。分配比例在发射时固定，并显示在发射页上。`,
          ),
        ],
        [
          t("Who runs Maker, and can anyone take its money?", "谁在运行 Maker？有人能拿走其中的资金吗？"),
          t(
            "The AURIO team's keeper decides when Maker trades; the contracts set how much and at what price. Nobody can withdraw Maker's money, AURIO included, and money put in can't be taken back.",
            "AURIO 团队的 keeper 决定 Maker 何时交易，合约决定交易数量和价格。任何人都无法提取 Maker 中的资金，AURIO 也不例外；存入的资金也无法取回。",
          ),
        ],
        [
          t("What happens if a coin doesn't graduate?", "代币未能毕业会怎样？"),
          t(
            "After 30 days it fails: buying closes and holders can still sell back to the curve. The creator and holders keep getting their parts of its fees. The rest goes to $AURIO buybacks for a BNB coin, or to its pair's weekly burn for a coin with another pair.",
            "30 天后即为失败：买入关闭，持币者仍可卖回内盘。创建者和持币者照常获得各自的手续费份额。其余部分：与 BNB 配对的代币用于回购 $AURIO，其他配对资产的代币则转入该配对资产的每周销毁。",
          ),
        ],
        [
          t("How do holders get their part?", "持币者如何领取分红？"),
          t(
            "Through Flap's dividend contract for the coin, in the coin's pair. Every wallet with at least 10,000 coins earns its share and claims it there.",
            "通过 Flap 为该代币提供的分红合约，以代币的配对资产发放。持有至少 10,000 枚的钱包都会获得相应份额，并在该合约中领取。",
          ),
        ],
        [
          t("Are Points worth anything?", "积分有价值吗？"),
          t(
            "Maybe not. Points are discretionary: the AURIO team decides each season's list. They are paid only in $AURIO bought with AURIO's own fee from failed coins, and $AURIO doesn't exist yet.",
            "不一定。积分由团队自行决定，每个赛季的名单由 AURIO 团队确定。积分只以 $AURIO 发放，这些 $AURIO 只用 AURIO 自己从失败代币收取的手续费买入，而 $AURIO 尚未发行。",
          ),
        ],
        [
          t("Can AURIO change my coin after launch?", "AURIO 能在发射后更改我的代币吗？"),
          t(
            "No. The contracts can't be upgraded, and a coin keeps its fee, split and limits. AURIO's Safe and Flap's Guardian can pause the keeper's jobs, but not trading, and they can't move money out.",
            "不能。合约不可升级，代币的手续费、分配和各项限制保持不变。AURIO 的 Safe 和 Flap 的 Guardian 可以暂停 keeper 的操作，但不能暂停交易，也无法转出资金。",
          ),
        ],
        [
          t("Can I pair my coin with a stablecoin or a stock?", "我的代币可以与稳定币或股票配对吗？"),
          t(
            "Not yet. Both are in development and open only once Flap switches them on. Stock pairs will be closed to US persons.",
            "暂时不行。两者都在开发中，只有在 Flap 开放后才可用。股票交易对将不面向美国人士。",
          ),
        ],
        [
          t("What does a launch cost?", "发射需要多少费用？"),
          t(
            "AURIO charges no launch fee, only network gas. You pay for what you choose: your first buy with its fees, BNB for Maker, Floor orders, and the copy fine if the ticker is in use.",
            "AURIO 不收发射费，只需支付网络 Gas。其余费用取决于你的选择：首笔买入及其手续费、存入 Maker 的 BNB、托底买单，以及代币符号已被使用时的仿盘费。",
          ),
        ],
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
            {p.more && (
              <p>
                <Link href={p.more[0]}>{p.more[1]}</Link>
              </p>
            )}
            {p.faq && (
              <div className="faq">
                {p.faq.map(([q, a]) => (
                  <details key={q}>
                    <summary>{q}</summary>
                    <p>{a}</p>
                  </details>
                ))}
              </div>
            )}
          </section>
        ))}
      </article>
    </div>
  );
}
