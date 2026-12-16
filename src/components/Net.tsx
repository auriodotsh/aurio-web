"use client";
import Link from "next/link";
import { useLang } from "@/lib/i18n";
import { MAINNET, netBadge, netLead, netNote } from "@/lib/launch-status";

/** "Testnet", for as long as AURIO isn't live on mainnet */
export function NetBadge({ className = "" }: { className?: string }) {
  const { t } = useLang();
  if (MAINNET) return null;
  return (
    <Link href="/docs#status" className={`net-badge ${className}`} title={`${netLead(t)} ${netNote(t)}`}>
      {netBadge(t)}
    </Link>
  );
}

/** the notice at the top of the app and the docs */
export function NetNote() {
  const { t } = useLang();
  if (MAINNET) return null;
  return (
    <p className="net-note" role="note">
      <b>{netLead(t)}</b>
      <span>{netNote(t)}</span>
    </p>
  );
}
