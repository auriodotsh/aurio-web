# AURIO

The fair, all-in-one launchpad on BNB Chain, built on [Flap](https://flap.sh). [aurio.sh](https://aurio.sh) · [Docs](https://aurio.sh/docs) · [Risks](https://aurio.sh/risk) · [@Auriodotsh](https://x.com/Auriodotsh)

![The AURIO landing page](.github/landing.jpg)

This repository is the website and app, in English and Chinese.

## Status

- **Testnet phase.** AURIO's contracts run on BNB Testnet only. Launches open once Flap's Internal Market goes live on BNB Chain. Until then this site doesn't launch or trade on any chain.
- **Not audited yet.** The contracts are in review with Flap's team and have not been audited. They are not part of this repository.
- AURIO is a separate project from Flap.

## What a launch includes

Every coin starts under the same rules:

- The first block is for the creator only, up to 2% of the supply.
- From the next block anyone can buy, at most 2% of the supply per wallet until graduation. The limit is per wallet: someone with several wallets can get around it.
- Reusing a ticker in its first week costs 0.2 BNB on the first day and 0.1 BNB after.
- At 16 BNB the coin graduates to PancakeSwap. A coin that doesn't graduate within 30 days fails: buying closes and holders can still sell.

The creator can add:

| Feature       | What it does                                                                                                                                          |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fee split     | A coin fee of 1% to 9.75%, split between Maker, holders and the creator. The creator gets 30% of it at most: 2.925% of every trade at the highest fee |
| Floor         | Up to five buy orders under the price                                                                                                                 |
| Maker         | A team-run market maker for the coin, with BNB from the creator and its part of the fees. Not refundable; 5% goes to the weekly burn                  |
| Exit Toll     | After graduation buys pay no fee and sells pay 1% to 10%, for 7 days to a year                                                                        |
| Creator lock  | Locks the creator's first buy in Flap's Token Locker for 1 to 12 months                                                                               |
| Trading pairs | BNB now. Stablecoins and tokenized stocks are in development, and stocks are closed to US persons                                                     |

AURIO takes 0.25% on top of the coin fee. It goes to the coin's Maker when the coin graduates. When a coin fails, its fees for Maker and AURIO and its Maker's BNB go to $AURIO buybacks (for a coin with another pair, to that pair's weekly burn).

AURIO Points are AURIO's own program. Points are discretionary: the AURIO team decides each season's list.

AURIO's contracts can't be upgraded. A coin keeps the rules it launched with. Tokens can lose all of their value.

The full rules and fees are in the [docs](https://aurio.sh/docs), and the risks in plain words at [aurio.sh/risk](https://aurio.sh/risk).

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

```
src/app                  routes, styles, metadata
src/components/landing   landing page
src/components/app       app pages and the docs (Docs.tsx, shown at /docs and /app/docs)
src/components/Risk.tsx  the risks page at /risk
src/lib/launch-status.ts testnet and launch switches
src/lib/launch.ts        launch settings, limits and costs
src/lib/curve.ts         bonding curve
test                     unit tests
```

Text is written inline in both languages with `t("English", "中文")`. A change to one needs a change to the other.

## Security

Report security problems by email to team@aurio.sh, not in a public issue. See [SECURITY.md](SECURITY.md).

## License

All rights reserved. The code is public so it can be read and checked, not reused. See [LICENSE](LICENSE).
