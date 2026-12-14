"use client";
import { Icon } from "@/components/ui";
import { money, useBnb } from "@/lib/bnb-price";
import { useLang } from "@/lib/i18n";
import { pairName } from "@/lib/launch";
import { type Coin, capOf, changeOf } from "@/lib/store";
import { CoinArt } from "../CoinArt";
import { Age, Change } from "../bits";

/** only http(s) links, whatever was typed */
function safeUrl(input?: string) {
  const text = input?.trim();
  if (!text) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    return url.protocol.startsWith("http") && url.hostname.includes(".") ? url.href : null;
  } catch {
    return null;
  }
}

export function CoinHeader({ coin }: { coin: Coin }) {
  const { t } = useLang();
  const usd = useBnb();
  const links = [
    { label: "X", href: safeUrl(coin.links?.x) },
    { label: "Telegram", href: safeUrl(coin.links?.tg) },
    { label: t("Website", "官网"), href: safeUrl(coin.links?.web) },
  ].filter((link): link is { label: string; href: string } => !!link.href);
  return (
    <header className="coin-head">
      <CoinArt look={coin.look} image={coin.image} size={72} name={coin.name} />
      <div className="coin-id">
        <h1>{coin.name}</h1>
        <p>
          <b>{coin.ticker}</b>
          <span className="tagx">
            {coin.mine ? t("Preview coin", "预览代币") : t("Sample coin", "示例代币")}
          </span>
          {coin.setup?.badge.on && (
            <span className="tagx tag-badge">
              <Icon name="badge" />
              {t("Project", "项目")}
            </span>
          )}
          {coin.setup && coin.setup.pair !== "BNB" && (
            <span className="tagx">
              {t(`Paired with ${pairName(coin.setup)}`, `${pairName(coin.setup)} 交易对`)}
            </span>
          )}
          {coin.copyOf && (
            <span className="tagx tag-copy">{t(`Copy of ${coin.copyOf}`, `${coin.copyOf} 的仿盘`)}</span>
          )}
        </p>
        {coin.about && <p className="coin-about">{coin.about}</p>}
        {links.length > 0 && (
          <p className="coin-links">
            {links.map(({ label, href }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer nofollow">
                {label}
              </a>
            ))}
          </p>
        )}
      </div>
      <dl className="coin-nums">
        <div>
          <dt>{t("Market cap", "市值")}</dt>
          <dd className="num">
            {money(capOf(coin), usd)} <Change v={changeOf(coin)} />
          </dd>
        </div>
        <div>
          <dt>{t("Holders", "持币地址")}</dt>
          <dd className="num">{coin.holders}</dd>
        </div>
        <div>
          <dt>{t("Age", "币龄")}</dt>
          <dd className="num">
            <Age coin={coin} />
          </dd>
        </div>
      </dl>
    </header>
  );
}
