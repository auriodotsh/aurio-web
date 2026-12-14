"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

/** Connection to a browser wallet (EIP-6963). It reads the address and balance and can ask to switch to BNB Chain, never for a signature. */
type Provider = { request: (a: { method: string; params?: unknown[] }) => Promise<unknown> };
export type Found = { info: { uuid: string; name: string; icon: string }; provider: Provider };
type State = {
  found: Found[];
  address: string | null;
  balance: number | null;
  open: boolean;
  setOpen: (v: boolean) => void;
  connect: (f: Found) => Promise<string | null>;
  disconnect: () => void;
};
const Ctx = createContext<State | null>(null);
const BSC = "0x38";

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [found, setFound] = useState<Found[]>([]);
  const [address, setAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<Found>).detail;
      setFound((l) => (l.some((x) => x.info.uuid === d.info.uuid) ? l : [...l, d]));
    };
    addEventListener("eip6963:announceProvider", on);
    dispatchEvent(new Event("eip6963:requestProvider"));
    return () => removeEventListener("eip6963:announceProvider", on);
  }, []);
  const connect = useCallback(async (f: Found) => {
    try {
      const [a] = (await f.provider.request({ method: "eth_requestAccounts" })) as string[];
      if (!a) return "none";
      try {
        await f.provider.request({ method: "wallet_switchEthereumChain", params: [{ chainId: BSC }] });
      } catch {}
      setAddress(a);
      setOpen(false);
      try {
        const [b, c] = (await Promise.all([
          f.provider.request({ method: "eth_getBalance", params: [a, "latest"] }),
          f.provider.request({ method: "eth_chainId" }),
        ])) as string[];
        setBalance(c === BSC ? Number(BigInt(b) / 10n ** 12n) / 1e6 : null);
      } catch {}
      return null;
    } catch {
      return "refused";
    }
  }, []);
  const disconnect = useCallback(() => {
    setAddress(null);
    setBalance(null);
  }, []);
  const v = useMemo(
    () => ({ found, address, balance, open, setOpen, connect, disconnect }),
    [found, address, balance, open, connect, disconnect],
  );
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}
export function useWallet() {
  const c = useContext(Ctx);
  if (!c) throw new Error("WalletProvider missing");
  return c;
}
export const short = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;
