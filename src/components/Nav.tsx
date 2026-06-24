import { Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";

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
