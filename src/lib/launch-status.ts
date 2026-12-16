type T = (en: string, zh: string) => string;

/**
 * Where AURIO stands. These two switches are the only place to change it.
 *
 * MAINNET: AURIO's contracts are live on BNB Chain. Today they run on BNB Testnet only, and Flap's Internal Market, which
 * they are built on, isn't live on BNB Chain yet. While this is false, every page shows the Testnet badge and notice.
 *
 * LAUNCHES_OPEN: the launch page sends launches. This public site has no chain code, so pressing Launch only says that
 * launches aren't open. Turn it on only together with the code that sends the launch.
 */
export const MAINNET: boolean = false;
export const LAUNCHES_OPEN: boolean = false;

export const netBadge = (t: T) => t("Testnet", "测试网");

/** the notice at the top of the app and the docs, after "Testnet phase." */
export const netLead = (t: T) => t("Testnet phase.", "测试网阶段。");
export const netNote = (t: T) =>
  t(
    "AURIO isn't live on mainnet yet: its contracts run on BNB Testnet only, and launches open once Flap's Internal Market goes live on BNB Chain. This site doesn't launch or trade on any chain today.",
    "AURIO 尚未在主网上线：合约目前仅部署在 BNB 测试网，待 Flap 的 Internal Market 在 BNB Chain 上线后才会开放发射。本网站目前不在任何链上发射或交易代币。",
  );

/** what the launch button says after it is pressed */
export const closedNote = (t: T) =>
  t(
    "Launches aren't open yet. AURIO is in its testnet phase. Nothing was sent and no BNB was spent.",
    "发射尚未开放，AURIO 仍处于测试网阶段。未发送任何交易，也未花费 BNB。",
  );
