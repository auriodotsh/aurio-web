"use client";
import Link from "next/link";
import { CREATOR_MAX } from "@/components/FeeMixer";
import { GRADUATE_BNB } from "@/lib/curve";
import { useLang } from "@/lib/i18n";
import { FEE_MAX, TAX_MAX, TOLL_MIN, copyFine, creatorMaxOfTrade } from "@/lib/launch";
import { X_HANDLE } from "@/lib/links";

type Part = { id: string; title: string; body: string[] };

/** aurio.sh/risk: what can go wrong, in plain words. Every number has to match the contracts, like the docs. */
export function Risk() {
  const { t } = useLang();
  const day = copyFine(0);
  const week = copyFine(1440);
  const parts: Part[] = [
    {
      id: "testnet",
      title: t("Experimental, on testnet", "实验性软件，仍在测试网"),
      body: [
        t(
          "AURIO is experimental software in its testnet phase. Its contracts run on BNB Testnet only, and this site doesn't launch or trade on any chain today. The numbers here are those of the testnet contracts and can still change before mainnet.",
          "AURIO 是一款处于测试网阶段的实验性软件。合约只在 BNB 测试网上运行，本网站目前不会在任何链上发射或交易代币。本页数字以测试网上的合约为准，主网上线前仍可能调整。",
        ),
      ],
    },
    {
      id: "audit",
      title: t("Not audited yet", "尚未审计"),
      body: [
        t(
          "The contracts are in review with Flap's team and have not been audited yet. Being public doesn't make them safe. A bug could lose money. The contracts can't be upgraded, so a fix means a new factory, and coins made before keep their rules.",
          "合约正在由 Flap 团队审查，尚未经过审计。合约公开并不代表安全，一个漏洞就可能造成资金损失。合约不可升级，因此修复问题需要部署新的工厂合约，此前发射的代币沿用原有规则。",
        ),
      ],
    },
    {
      id: "framework",
      title: t("Contracts AURIO doesn't run", "不由 AURIO 运行的合约"),
      body: [
        t(
          "AURIO is built on Flap. Coins trade through Flap's Portal and Internal Market, Flap's Guardian can pause AURIO's contracts, and coins that graduate trade on PancakeSwap. AURIO doesn't control any of these. Flap can update its own contracts, and a fault or change in any of them can affect AURIO coins. BNB Chain itself can be slow or congested.",
          "AURIO 基于 Flap 构建。代币通过 Flap 的 Portal 和 Internal Market 交易，Flap 的 Guardian 可以暂停 AURIO 的合约，毕业后的代币在 PancakeSwap 上交易。这些都不受 AURIO 控制。Flap 可以更新自己的合约，其中任何一个出现故障或变更，都可能影响 AURIO 上的代币。BNB Chain 本身也可能变慢或拥堵。",
        ),
      ],
    },
    {
      id: "memecoins",
      title: t("Memecoins can go to zero", "Meme 币可能归零"),
      body: [
        t(
          "Most new coins lose most or all of their value, and any coin can go to zero. Prices can move very fast. Start small, and only use money you can afford to lose.",
          "大多数新代币最终会损失大部分甚至全部价值，任何代币都可能归零，价格也可能剧烈波动。请从小额开始，只使用你能承受损失的资金。",
        ),
      ],
    },
    {
      id: "advice",
      title: t("Not financial advice", "不构成投资建议"),
      body: [
        t(
          "Nothing on this site is financial, investment, legal or tax advice. AURIO doesn't recommend any coin. Decide for yourself.",
          "本网站的任何内容都不构成财务、投资、法律或税务建议。AURIO 不推荐任何代币，请自行判断。",
        ),
      ],
    },
    {
      id: "maker",
      title: "Maker",
      body: [
        t(
          "Maker is a team-run market maker. AURIO's keeper decides when it trades, inside limits the contracts set. It can soften a fall, not stop one. Its launch buys can be seen coming, so others can trade around them. BNB put into Maker can't be taken back, and 5% of it goes to the weekly burn pot.",
          "Maker 是由团队运行的做市商，何时交易由 AURIO 的 keeper 在合约设定的限制内决定。它可以减缓下跌，但无法阻止下跌。它的开盘买入可以被提前预判，其他人可以针对这些买入进行交易。存入 Maker 的 BNB 无法取回，其中 5% 进入每周销毁资金池。",
        ),
        t(
          "On the curve, Maker's buys are checked only against the price at the start of the block. If the keeper's key were stolen, it could make Maker buy into a pump until the owner or Flap's Guardian pauses.",
          "内盘阶段，Maker 的买入只对照区块开始时的价格进行检查。如果 keeper 的密钥被盗，攻击者可能让 Maker 在拉盘时跟着买入，直到所有者或 Flap 的 Guardian 暂停合约。",
        ),
      ],
    },
    {
      id: "points",
      title: t("Points", "积分"),
      body: [
        t(
          "Points are discretionary: the AURIO team decides each season's list. They are paid only in $AURIO bought with AURIO's own fee from failed coins, and $AURIO doesn't exist yet. Points may never have any value.",
          "积分由团队自行决定，每个赛季的名单由 AURIO 团队确定。积分只以 $AURIO 发放，这些 $AURIO 只用 AURIO 自己从失败代币收取的手续费买入，而 $AURIO 尚未发行。积分可能永远没有任何价值。",
        ),
      ],
    },
    {
      id: "failed",
      title: t("Failed coins", "失败代币"),
      body: [
        t(
          `A coin that doesn't reach ${GRADUATE_BNB} BNB within 30 days fails. Buying closes; holders can still sell back to the curve. The coin's AURIO fee and its Maker's BNB then go to $AURIO buybacks (for a coin with another pair, to that pair's weekly burn). They don't go back to the creator or to holders.`,
          `30 天内未达到 ${GRADUATE_BNB} BNB 的代币即为失败。买入关闭，持币者仍可卖回内盘。随后，该代币的 AURIO 手续费和其 Maker 中的 BNB 用于回购 $AURIO（其他配对资产的代币则转入该配对资产的每周销毁），不会退还给创建者或持币者。`,
        ),
      ],
    },
    {
      id: "limit",
      title: t("The 2% limit", "2% 上限"),
      body: [
        t(
          "Until graduation a wallet can buy at most 2% of the supply. The limit is per wallet, so someone with several wallets can get around it. It doesn't stop bundles or snipers.",
          "毕业前，每个钱包最多买入总量的 2%。该上限按钱包计算，拥有多个钱包的人可以绕过。它无法阻止捆绑买入或狙击。",
        ),
      ],
    },
    {
      id: "creator",
      title: t("The creator's share", "创建者份额"),
      body: [
        t(
          `A creator can take up to ${CREATOR_MAX}% of the coin fee, paid to wallets they choose. At the highest coin fee, ${FEE_MAX}%, that is ${creatorMaxOfTrade}% of every trade. The split is fixed at launch and public on-chain. Check it before you buy.`,
          `创建者最多可获得代币手续费的 ${CREATOR_MAX}%，支付到其指定的钱包。在最高代币手续费 ${FEE_MAX}% 下，相当于每笔交易的 ${creatorMaxOfTrade}%。分配比例在发射时固定，并在链上公开。买入前请先查看。`,
        ),
      ],
    },
    {
      id: "toll",
      title: t("Exit Toll", "离场费"),
      body: [
        t(
          `A coin can have an Exit Toll: for 2 to 365 days after graduation, buys pay no fee and sells pay ${TOLL_MIN}% to ${TAX_MAX}%. Selling such a coin costs more than buying it. Check the toll before you buy.`,
          `代币可以设置离场费：毕业后 2 至 365 天内，买入免手续费，卖出收取 ${TOLL_MIN}% 至 ${TAX_MAX}%。卖出这类代币的成本高于买入。买入前请先查看离场费。`,
        ),
      ],
    },
    {
      id: "copy",
      title: t("Copy fines", "仿盘费"),
      body: [
        t(
          `A ticker belongs to its first coin. Using it again costs ${day} BNB while that coin is under a day old and ${week} BNB until it is a week old. A fine used by a launch isn't refunded (one paid but not used can be taken back), and the new coin is marked as a copy. After a week a ticker is free to reuse, so check a coin's contract address, not only its ticker.`,
          `代币符号归首个使用它的代币所有。原代币上线不足一天时，重复使用该符号需支付 ${day} BNB；上线满一天、不足一周时为 ${week} BNB。已用于发射的仿盘费不予退还（已支付但未使用的可以取回），新代币会被标记为仿盘。一周后，代币符号可以免费重复使用，因此请核对代币的合约地址，而不只看代币符号。`,
        ),
      ],
    },
    {
      id: "stocks",
      title: t("Stock pairs", "股票交易对"),
      body: [
        t(
          "Stock pairs are in development. Tokenized stocks are issued by third parties, not by AURIO or Flap, under their own terms. Their issuer can freeze addresses, including AURIO's contracts. They are not available to US persons. The site closes stock pairs to visitors it sees in the US, but that check is easy to get around and doesn't change the rule.",
          "股票交易对正在开发中。代币化股票由第三方按其自身条款发行，并非由 AURIO 或 Flap 发行。发行方可以冻结地址，包括 AURIO 的合约。代币化股票不面向美国人士。本网站会对识别为位于美国的访问者关闭股票交易对，但这一检查很容易绕过，也不会改变上述规定。",
        ),
      ],
    },
    {
      id: "token",
      title: t("No AURIO token yet", "AURIO 尚无代币"),
      body: [
        t(
          `AURIO has no token yet. Anything called $AURIO today is not ours. Check aurio.sh and @${X_HANDLE} on X before you trust any address.`,
          `AURIO 目前没有发行代币。现在任何名为 $AURIO 的代币都不是我们的。在信任任何地址之前，请先通过 aurio.sh 和 X 上的 @${X_HANDLE} 核实。`,
        ),
      ],
    },
    {
      id: "wallet",
      title: t("Your wallet", "你的钱包"),
      body: [
        t(
          "You are responsible for your own wallet, keys and seed phrase. AURIO will never ask for them. Connecting a wallet to this site only reads your address and balance and never needs a signature. Check every transaction in your wallet before you sign it.",
          "你的钱包、私钥和助记词由你自己负责。AURIO 绝不会向你索取这些信息。在本网站连接钱包只会读取你的地址和余额，从不需要签名。签名前，请在钱包中仔细核对每一笔交易。",
        ),
      ],
    },
    {
      id: "final",
      title: t("No reversals", "交易不可撤销"),
      body: [
        t(
          "Transactions on BNB Chain can't be reversed. A trade or transfer sent by mistake can't be undone, and AURIO can't refund it.",
          "BNB Chain 上的交易无法撤销。误发的交易或转账无法挽回，AURIO 也无法退款。",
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
        <h1>{t("Risks", "风险提示")}</h1>
        <p className="docs-lead">
          {t(
            "What can go wrong, in plain words. Read it before you launch or trade.",
            "可能出什么问题，这里用直白的话说清楚。发射或交易前请先阅读。",
          )}{" "}
          <span className="docs-date">{t("Updated 16 December 2026.", "更新于 2026 年 12 月 16 日。")}</span>
        </p>
        {parts.map((p) => (
          <section key={p.id} id={p.id}>
            <h2>{p.title}</h2>
            {p.body.map((b, i) => (
              <p key={i}>{b}</p>
            ))}
          </section>
        ))}
        <p className="docs-more">
          {t("How everything works is in the ", "完整规则见")}
          <Link href="/docs">{t("docs", "文档")}</Link>
          {t(".", "。")}
        </p>
      </article>
    </div>
  );
}
