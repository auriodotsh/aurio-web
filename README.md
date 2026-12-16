# AURIO

The fair, all-in-one launchpad on BNB Chain. [aurio.sh](https://aurio.sh) · [@Auriodotsh](https://x.com/Auriodotsh)

![The AURIO landing page](.github/landing.jpg)

This is the website and app, in English and Chinese.

Launches are not open yet. The contracts are built on [Flap](https://flap.sh) and have not been audited. They are not part of this repository. Their addresses will be listed in the [docs](https://aurio.sh/app/docs) when they go live.

## What a launch includes

Every coin starts under the same rules:

- The first block is for the creator only, up to 2% of the supply.
- From the next block anyone can buy, at most 2% of the supply per wallet until graduation. AURIO's Maker, Floor and Burn Wallet contracts are exempt.
- Reusing a ticker in its first week costs 0.1 to 0.2 BNB.
- At 16 BNB the coin moves to PancakeSwap.

The creator can add:

| Feature       | What it does                                                                                                             |
| ------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Fee split     | Splits the coin fee between Maker, holders and the creator (30% at most). AURIO's 0.25% is on top                        |
| Trading pairs | BNB first, then stablecoins and tokenized stocks as Flap supports them                                                   |
| Floor         | Up to five buy orders under the price                                                                                    |
| Market maker  | Team-run, trades only that coin, with BNB from the creator and its part of the fees. Not refundable, 5% to a weekly burn |
| Exit Toll     | After graduation buys are free and sells pay 1% to 10%, for up to a year                                                 |
| Creator lock  | Locks the creator's first buy in Flap's Token Locker for 1 to 12 months                                                  |

Holders claim their part of the fee as BNB through Flap's dividend contract for each coin.

AURIO Points are AURIO's own program. Traders, callers and creators earn points that convert to $AURIO, bought only with AURIO's own 0.25% from coins that failed. They are counted from public trades, in seasons of four weeks. Points are discretionary: the AURIO team decides each season's list.

AURIO's contracts can't be upgraded. A coin keeps the rules it launched with.

The full rules, fees and risks are in the [docs](https://aurio.sh/app/docs).

## Development

Needs Node 22 or newer and pnpm.

```bash
pnpm install
pnpm dev
```

| Command          |                                   |
| ---------------- | --------------------------------- |
| `pnpm test`      | Unit tests for the curve and fees |
| `pnpm typecheck` | TypeScript                        |
| `pnpm lint`      | ESLint                            |
| `pnpm format`    | Prettier                          |
| `pnpm build`     | Production build                  |

## Structure

```
src/app                  routes, styles, metadata
src/components/landing   landing page
src/components/app       app pages (launch form in app/launch, coin page in app/coin)
src/lib/curve.ts         bonding curve
src/lib/launch.ts        launch settings, limits and costs
src/lib/points.ts        what earns points
src/scene                WebGL landscape and opening animation
test                     unit tests
```

Text is written inline in both languages with `t("English", "中文")`. A change to one needs a change to the other.

## Security

See [SECURITY.md](SECURITY.md).

## License

All rights reserved. The code is public so it can be read and checked, not reused. See [LICENSE](LICENSE).
