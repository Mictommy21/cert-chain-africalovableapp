import { Link } from "@tanstack/react-router";
import { ShieldCheck, Wallet, AlertTriangle, Loader2 } from "lucide-react";
import { useWallet } from "@/hooks/use-wallet";
import { toast } from "sonner";

function shortAddr(a: string) {
  return `${a.slice(0, 6)}…${a.slice(-4)}`;
}

function WalletButton() {
  const { address, connecting, isCorrectNetwork, connect, switchNetwork } = useWallet();

  async function handleConnect() {
    try {
      await connect();
      toast.success("Wallet connected to Avalanche Fuji");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to connect wallet");
    }
  }

  async function handleSwitch() {
    try {
      await switchNetwork();
      toast.success("Switched to Avalanche Fuji");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to switch network");
    }
  }

  if (!address) {
    return (
      <button
        onClick={handleConnect}
        disabled={connecting}
        className="hidden sm:inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary px-3 py-2 text-xs font-medium text-foreground hover:bg-accent transition-colors disabled:opacity-60"
      >
        {connecting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wallet className="h-3.5 w-3.5" />}
        Connect Core Wallet
      </button>
    );
  }

  if (!isCorrectNetwork) {
    return (
      <button
        onClick={handleSwitch}
        className="hidden sm:inline-flex items-center gap-1.5 rounded-md bg-destructive px-3 py-2 text-xs font-medium text-destructive-foreground hover:opacity-90 transition-opacity"
      >
        <AlertTriangle className="h-3.5 w-3.5" /> Switch to Fuji
      </button>
    );
  }

  return (
    <div className="hidden sm:inline-flex items-center gap-1.5 rounded-md border border-success/40 bg-success/10 px-3 py-2 text-xs font-medium text-success">
      <span className="h-1.5 w-1.5 rounded-full bg-success" /> {shortAddr(address)}
    </div>
  );
}

export function Nav() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm transition-transform group-hover:scale-105">
            <ShieldCheck className="h-5 w-5" strokeWidth={2.5} />
          </div>
          <div className="leading-tight">
            <div className="font-display text-base font-bold">CertiChain</div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Avalanche verified
            </div>
          </div>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2 text-sm">
          <Link
            to="/"
            activeOptions={{ exact: true }}
            className="px-3 py-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            activeProps={{ className: "text-foreground font-medium" }}
          >
            Home
          </Link>
          <Link
            to="/verify"
            className="px-3 py-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            activeProps={{ className: "text-foreground font-medium" }}
          >
            Verify
          </Link>
          <WalletButton />
          <Link
            to="/admin"
            className="ml-1 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:opacity-90 transition-opacity"
          >
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}
