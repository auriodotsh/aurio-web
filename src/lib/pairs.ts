/**
 * What a coin can trade against. BNB is live. The others open only once Flap switches them on for new coins on its
 * Internal Market; until then the site shows them as in development.
 */
export type PairKind = "bnb" | "stable" | "stock";
export type Asset = { ticker: string; name: string; zh: string; kind: PairKind };

export const BNB_PAIR: Asset = { ticker: "BNB", name: "BNB", zh: "BNB", kind: "bnb" };

export const STABLES: readonly Asset[] = [
  { ticker: "USD1", name: "USD1", zh: "USD1", kind: "stable" },
  { ticker: "USDT", name: "Tether USD", zh: "Tether USD", kind: "stable" },
];

/** Tokenized stocks and funds that trade on BNB Chain as bStocks. A short list of the best known; there are more. */
export const STOCKS: readonly Asset[] = [
  { ticker: "NVDA", name: "Nvidia", zh: "英伟达", kind: "stock" },
  { ticker: "TSLA", name: "Tesla", zh: "特斯拉", kind: "stock" },
  { ticker: "AAPL", name: "Apple", zh: "苹果", kind: "stock" },
  { ticker: "MSFT", name: "Microsoft", zh: "微软", kind: "stock" },
  { ticker: "AMZN", name: "Amazon", zh: "亚马逊", kind: "stock" },
  { ticker: "GOOGL", name: "Alphabet", zh: "Alphabet", kind: "stock" },
  { ticker: "META", name: "Meta", zh: "Meta", kind: "stock" },
  { ticker: "SPCX", name: "SpaceX", zh: "SpaceX", kind: "stock" },
  { ticker: "COIN", name: "Coinbase", zh: "Coinbase", kind: "stock" },
  { ticker: "MSTR", name: "Strategy", zh: "Strategy", kind: "stock" },
  { ticker: "CRCL", name: "Circle", zh: "Circle", kind: "stock" },
  { ticker: "PLTR", name: "Palantir", zh: "Palantir", kind: "stock" },
  { ticker: "AMD", name: "AMD", zh: "AMD", kind: "stock" },
  { ticker: "MU", name: "Micron", zh: "美光", kind: "stock" },
  { ticker: "SPY", name: "S&P 500 ETF", zh: "标普 500 ETF", kind: "stock" },
  { ticker: "QQQ", name: "Nasdaq-100 ETF", zh: "纳指 100 ETF", kind: "stock" },
];

export const stockOf = (ticker: string) => STOCKS.find((s) => s.ticker === ticker) ?? STOCKS[0];

/** US persons can't hold tokenized stocks: the United States and its territories */
export const STOCK_BLOCKED = ["US", "PR", "GU", "VI", "AS", "MP", "UM"];
