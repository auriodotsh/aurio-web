"use client";
import { useState } from "react";
import { Btn, Icon } from "@/components/ui";
import { useLang } from "@/lib/i18n";
import { useWallet } from "@/lib/wallet";
import { Amount } from "../FloorEditor";

export function AddBnb({ label, note }: { label: string; note: string }) {
  const { t } = useLang();
  const wallet = useWallet();
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(0.1);
  const [done, setDone] = useState(false);
  if (!open)
    return (
      <button type="button" className="addbnb-open" onClick={() => setOpen(true)}>
        <Icon name="plus" />
        {label}
      </button>
    );
  return (
    <div className="addbnb">
      <div>
        <Amount value={amount} max={1000} onChange={setAmount} label={label} /> <span>BNB</span>
        <Btn type="button" onClick={() => (wallet.address ? setDone(true) : wallet.setOpen(true))}>
          {t("Add", "添加")}
        </Btn>
      </div>
      <p role="status">
        {done
          ? t(
              "Available when AURIO goes live. No transaction was sent.",
              "AURIO 上线后开放，本次未发送任何交易。",
            )
          : note}
      </p>
    </div>
  );
}
