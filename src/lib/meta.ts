import type { Metadata } from "next";
import { X_HANDLE } from "./links";

export const SITE = "https://aurio.sh";
export const SITE_TITLE = "AURIO | More than a launch.";
export const SITE_DESCRIPTION =
  "The fair, all-in-one launchpad on BNB Chain, built on Flap. Testnet phase: not live on mainnet yet.";

/** the share image, so a page that sets its own Open Graph fields keeps it */
const IMAGE = { url: "/opengraph-image.jpg", width: 1200, height: 630, alt: "AURIO. More than a launch." };

/** Title, description, canonical address and share card of one page. `title` goes into "Title | AURIO". */
export function pageMeta(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "AURIO",
      url: path,
      title: `${title} | AURIO`,
      description,
      images: [IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      site: `@${X_HANDLE}`,
      creator: `@${X_HANDLE}`,
      title: `${title} | AURIO`,
      description,
      images: [IMAGE],
    },
  };
}

export const DOCS_META = pageMeta(
  "/docs",
  "Docs",
  "How AURIO works, in plain words: the fair start, fees and the creator's cap, Maker, Floor, the Burn Wallet, Points, graduation, failed coins, pairs, safety and risks. With an FAQ.",
);

export const RISK_META = pageMeta(
  "/risk",
  "Risks",
  "What can go wrong with AURIO, in plain words: testnet software, contracts not audited yet, coins that go to zero, Maker, Points, fees, stock pairs and your own wallet.",
);
