type T = (en: string, zh: string) => string;

export const flapName = (t: T) => t("Built on Flap", "基于 Flap 构建");

/** True of the curve only. Maker, Floor and the fee contracts are AURIO's own and hold BNB themselves. */
export const flapWhy = (t: T) =>
  t(
    "Coins trade through Flap's Portal. Until graduation, the BNB on the curve is held by Flap's contract, not by AURIO.",
    "代币通过 Flap 的 Portal 交易。毕业前，内盘中的 BNB 由 Flap 的合约保管，而非 AURIO。",
  );
