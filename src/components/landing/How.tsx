"use client";
import { Btn } from "@/components/ui";
import { GRADUATE_BNB } from "@/lib/curve";
import { useLang } from "@/lib/i18n";

/** One coin from the first block to PancakeSwap, then the terms in numbers. */
export function How() {
  const { t } = useLang();
  const steps = [
    [
      t("Create", "创建"),
      t(
        "Add an image, a name and a ticker. No launch fee, only network gas.",
        "上传图片，填写名称和代币符号。无发射费，仅需支付网络 Gas。",
      ),
    ],
    [
      t("First block", "首个区块"),
      t(
        "Only you can buy, up to 2% of the supply. After that, 2% per wallet until graduation.",
        "只有你可以买入，最多为总量的 2%。之后直到毕业，每个钱包最多 2%。",
      ),
    ],
    [
      t("On the curve", "内盘交易"),
      t("Anyone can trade. The price follows a bonding curve.", "所有人均可交易，价格由联合曲线决定。"),
    ],
    [
      t("Graduation", "毕业"),
      t(
        `At ${GRADUATE_BNB} BNB the coin moves to PancakeSwap.`,
        `内盘募集满 ${GRADUATE_BNB} BNB 后，代币进入 PancakeSwap。`,
      ),
    ],
  ];
  const terms = [
    [
      t("Supply", "总量"),
      t(
        "1 billion. 800 million are sold on the curve and 200 million go to the pool.",
        "10 亿枚，其中 8 亿枚在内盘出售，2 亿枚注入流动性池。",
      ),
    ],
    [
      t("Coin fee", "代币手续费"),
      t(
        "1% to 9.75%, set at launch and fixed. Split between Maker, holders and the creator, who gets 30% of it at most: 2.925% of every trade at the highest fee.",
        "1% 至 9.75%，发射时设定，之后不可更改。在 Maker 做市商、持币者和创建者之间分配，创建者最多获得其中的 30%，即最高费率下每笔交易的 2.925%。",
      ),
    ],
    [
      t("Platform fees", "平台手续费"),
      t(
        "AURIO 0.25% on top of the coin fee, returned to coins that graduate. Flap also takes its own fee on the curve, about 1%, set by Flap and not final yet.",
        "AURIO 在代币手续费之外另收 0.25%，返还给毕业的代币。Flap 在内盘另收自己的手续费，约 1%，由 Flap 设定，尚未最终确定。",
      ),
    ],
    [
      t("Ticker protection", "代币符号保护"),
      t(
        "A copy in the first week pays up to 0.2 BNB to the Maker of the ticker's largest coin.",
        "首周内的仿盘最多需支付 0.2 BNB，归该代币符号下市值最大代币的 Maker。",
      ),
    ],
    [
      t("Time limit", "时限"),
      t(
        "30 days to graduate. After that buying closes and holders can still sell. The creator and holders keep their parts of the fees. The rest, and its Maker's BNB, go to $AURIO buybacks; for a coin with another pair, to that pair's weekly burn.",
        "有 30 天时间毕业。逾期后买入关闭，持币者仍可卖出。创建者和持币者照常获得各自的手续费份额。其余部分以及该代币 Maker 中的 BNB 用于回购 $AURIO；其他配对资产的代币则转入该配对资产的每周销毁。",
      ),
    ],
    [
      t("No upgrades", "不可升级"),
      t(
        "AURIO's contracts can't be changed. A coin keeps the rules it launched with.",
        "AURIO 的合约无法更改，代币始终沿用发射时的规则。",
      ),
    ],
  ];
  return (
    <section className="how tone" data-tone="light" id="how">
      <div className="wrap">
        <h2>{t("From the first block to PancakeSwap", "从首个区块到 PancakeSwap")}</h2>
        <div className="how-path">
          <svg viewBox="0 0 1000 220" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 206C170 204 330 192 480 158S800 60 1000 14V220H0Z" className="how-fill" />
            <path
              d="M0 206C170 204 330 192 480 158S800 60 1000 14"
              className="how-line"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <i className="how-sun" aria-hidden="true" />
          <ol>
            {steps.map(([a, b]) => (
              <li key={a}>
                <h3>{a}</h3>
                <p>{b}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="how-terms">
          <dl>
            {terms.map(([a, b]) => (
              <div key={a}>
                <dt>{a}</dt>
                <dd>{b}</dd>
              </div>
            ))}
          </dl>
          <Btn href="/docs" kind="ghost">
            {t("Read the docs", "查看文档")}
          </Btn>
        </div>
      </div>
    </section>
  );
}
