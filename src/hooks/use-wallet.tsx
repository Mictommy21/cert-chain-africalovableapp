import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { connectWallet, ensureFujiNetwork, FUJI_CHAIN_ID_HEX, getInjectedProvider } from "@/lib/contract";

type WalletState = {
  address: string | null;
  chainId: string | null;
  connecting: boolean;
  isCorrectNetwork: boolean;
  connect: () => Promise<void>;
  switchNetwork: () => Promise<void>;
  disconnect: () => void;
};

const WalletContext = createContext<WalletState | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [chainId, setChainId] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.ethereum) return;
    const eth = window.ethereum;

    eth.request({ method: "eth_accounts" }).then((accs) => {
      const list = accs as string[];
      if (list.length > 0) setAddress(list[0]);
    }).catch(() => {});
    eth.request({ method: "eth_chainId" }).then((c) => setChainId(c as string)).catch(() => {});

    const onAccounts = (...args: unknown[]) => {
      const accs = args[0] as string[];
      setAddress(accs && accs.length > 0 ? accs[0] : null);
    };
    const onChain = (...args: unknown[]) => setChainId(args[0] as string);
    eth.on?.("accountsChanged", onAccounts);
    eth.on?.("chainChanged", onChain);
    return () => {
      eth.removeListener?.("accountsChanged", onAccounts);
      eth.removeListener?.("chainChanged", onChain);
    };
  }, []);

  async function connect() {
    setConnecting(true);
    try {
      const addr = await connectWallet();
      setAddress(addr);
      const eth = getInjectedProvider();
      const c = (await eth.request({ method: "eth_chainId" })) as string;
      setChainId(c);
    } finally {
      setConnecting(false);
    }
  }

  async function switchNetwork() {
    await ensureFujiNetwork();
    const eth = getInjectedProvider();
    const c = (await eth.request({ method: "eth_chainId" })) as string;
    setChainId(c);
  }

  function disconnect() {
    setAddress(null);
  }

  return (
    <WalletContext.Provider
      value={{
        address,
        chainId,
        connecting,
        isCorrectNetwork: chainId?.toLowerCase() === FUJI_CHAIN_ID_HEX,
        connect,
        switchNetwork,
        disconnect,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used within WalletProvider");
  return ctx;
}
