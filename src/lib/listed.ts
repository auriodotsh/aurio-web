/** A coin as lists show it. */
export type Listed = {
  id: string;
  ticker: string;
  name: string;
  /** which of the drawn pictures a coin without an image gets */
  look: number;
  image?: string;
  stage: Stage;
  /** minutes since launch */
  mins: number;
  holders: number;
  /** market cap in BNB */
  cap: number;
  /** percent */
  change: number;
  progress: number;
  /** recent prices, oldest first */
  line: number[];
  badge: boolean;
};
export type Stage = "new" | "climbing" | "graduated";

const NONE: Listed[] = [];
/** Every AURIO coin. Empty until the first launch. */
export const useListed = () => NONE;
export const hrefOf = (c: Pick<Listed, "id">) => `/app/coin/${encodeURIComponent(c.id)}`;
