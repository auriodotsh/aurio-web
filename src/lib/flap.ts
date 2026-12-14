type T = (en: string, zh: string) => string;

/** AURIO is built on Flap's contracts. Anything more than that is only said once Flap has agreed to it. */
const FLAP_ENDORSED: boolean = false;
export const flapName = (t: T) =>
  FLAP_ENDORSED ? t("Supported by Flap", "由 Flap 支持") : t("Built on Flap", "基于 Flap 构建");

/** True of the curve only. Maker, Floor and the fee contracts are AURIO's own and hold BNB themselves. */
export const flapWhy = (t: T) =>
  t(
    "Coins trade through Flap's Portal. Until graduation, the BNB on the curve is held by Flap's contract, not by AURIO.",
    "代币通过 Flap 的 Portal 交易。毕业前，内盘中的 BNB 由 Flap 的合约保管，而非 AURIO。",
  );
