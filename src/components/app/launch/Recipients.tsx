"use client";
import { Icon } from "@/components/ui";
import { useLang } from "@/lib/i18n";
import { CREATORS_MAX, isWallet, type Setup } from "@/lib/launch";
import { Amount } from "../FloorEditor";
import type { OptionProps } from "./Option";

type Recipient = Setup["creators"][number];

/** who receives the creator's share of the fee */
export function Recipients({
  setup,
  update,
  error,
}: Pick<OptionProps, "setup" | "update"> & { error?: string }) {
  const { t } = useLang();
  const { creators } = setup;
  const total = creators.reduce((sum, c) => sum + c.pct, 0);

  const change = (index: number, next: Partial<Recipient>) =>
    update({ creators: creators.map((c, i) => (i === index ? { ...c, ...next } : c)) });

  const add = () => {
    const count = creators.length + 1;
    const each = Math.floor(100 / count);
    const first = 100 - each * (count - 1);
    update({ creators: [...creators, { to: "", pct: 0 }].map((c, i) => ({ ...c, pct: i ? each : first })) });
  };

  // the share of a removed wallet goes to the first one
  const remove = (index: number) => {
    const [first, ...rest] = creators.filter((_, i) => i !== index);
    update({ creators: [{ ...first, pct: first.pct + creators[index].pct }, ...rest] });
  };

  return (
    <div className="payees">
      <h4>{t("Creator share recipients", "创建者份额的接收钱包")}</h4>
      {creators.length === 1 ? (
        <p className="hint">{t("Paid to the wallet you launch with.", "支付给你发射时使用的钱包。")}</p>
      ) : (
        <ul>
          {creators.map((c, i) => (
            <li key={i}>
              <input
                value={c.to}
                placeholder="0x…"
                spellCheck={false}
                autoComplete="off"
                aria-label={t(`Wallet ${i + 1}`, `钱包 ${i + 1}`)}
                aria-invalid={!!error && !isWallet(c.to)}
                onChange={(e) => change(i, { to: e.target.value.trim() })}
              />
              <label>
                <Amount
                  value={c.pct}
                  max={100}
                  step={5}
                  label={t(`Share for wallet ${i + 1}`, `钱包 ${i + 1} 的比例`)}
                  onChange={(pct) => change(i, { pct })}
                />
                %
              </label>
              <button type="button" aria-label={t("Remove wallet", "移除钱包")} onClick={() => remove(i)}>
                <Icon name="close" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="optrow">
        {creators.length < CREATORS_MAX && (
          <button type="button" className="adder" onClick={add}>
            <Icon name="plus" />
            {t("Add wallet", "添加钱包")}
          </button>
        )}
        {creators.length > 1 && (
          <span className="hint num" data-bad={total !== 100}>
            {t(`${total}% of 100%`, `已分配 ${total}%`)}
          </span>
        )}
      </div>
      {error && <p className="bad">{error}</p>}
    </div>
  );
}
