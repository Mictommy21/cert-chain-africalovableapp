import { createFileRoute, Link } from "@tanstack/react-router";
import { Nav } from "@/components/Nav";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Search, Award, Database, Lock, Globe2, ArrowRight, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CertiChain — Blockchain-verified academic certificates" },
      { name: "description", content: "Issue tamper-proof certificates on Avalanche and let anyone verify them in seconds. Built for African universities, colleges and bootcamps." },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <Nav />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, oklch(0.18 0.03 260) 1px, transparent 0)",
            backgroundSize: "32px 32px",
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 pt-20 pb-24 sm:pt-28 sm:pb-32">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
                <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                Powered by Avalanche C-Chain
              </div>
              <h1 className="mt-6 text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.05] tracking-tight text-foreground">
                Certificates you<br />
                <span style={{ backgroundImage: "var(--gradient-avalanche)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
                  can actually trust.
                </span>
              </h1>
              <p className="mt-6 max-w-xl text-lg text-muted-foreground leading-relaxed">
                CertiChain anchors every certificate to the Avalanche blockchain — so universities, colleges and bootcamps across Africa can issue credentials that employers verify in seconds, with zero forgery risk.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="h-12 px-6 text-base">
                  <Link to="/verify">
                    <Search className="mr-2 h-5 w-5" /> Verify a certificate
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-12 px-6 text-base">
                  <Link to="/admin">
                    Issue certificates <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              </div>
              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
                {["Tamper-proof", "Public verification", "No crypto wallet needed"].map((t) => (
                  <div key={t} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-success" /> {t}
                  </div>
                ))}
              </div>
            </div>

            {/* Mock certificate card */}
            <div className="lg:col-span-5">
              <div
                className="relative rounded-2xl border border-border bg-card p-6 sm:p-8"
                style={{ boxShadow: "var(--shadow-elegant)" }}
              >
                <div className="absolute -top-3 left-6 inline-flex items-center gap-1.5 rounded-full bg-success px-3 py-1 text-xs font-semibold text-success-foreground">
                  <ShieldCheck className="h-3.5 w-3.5" /> VERIFIED ON-CHAIN
                </div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Certificate of Completion</div>
                <div className="mt-3 font-display text-2xl font-bold text-foreground">Amara Okonkwo</div>
                <div className="mt-1 text-sm text-muted-foreground">has successfully completed</div>
                <div className="mt-2 text-lg font-semibold text-foreground">Full-Stack Web Development</div>

                <div className="mt-6 grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <div className="text-muted-foreground">Certificate ID</div>
                    <div className="font-mono mt-1 font-medium text-foreground">CERT-2026-A4F9E2C1</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Issue Date</div>
                    <div className="mt-1 font-medium text-foreground">June 24, 2026</div>
                  </div>
                </div>

                <div className="mt-5 rounded-lg bg-secondary p-3 text-[11px]">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Database className="h-3 w-3" /> Avalanche tx
                  </div>
                  <div className="font-mono mt-1 truncate text-foreground">0x9a3f…b7e2c814</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-border bg-secondary/40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-20">
          <div className="max-w-2xl">
            <div className="text-xs font-semibold uppercase tracking-wider text-primary">How it works</div>
            <h2 className="mt-3 text-4xl font-bold tracking-tight text-foreground">
              Three steps from issuance to lifetime verification.
            </h2>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              { icon: Award, title: "Issue", desc: "Admins enter the student's name and course. A unique ID is generated instantly." },
              { icon: Database, title: "Anchor", desc: "The certificate hash is recorded on Avalanche — fast, low-cost, and immutable." },
              { icon: Search, title: "Verify", desc: "Employers paste the certificate ID and see authenticity in under two seconds." },
            ].map((f, i) => (
              <div key={f.title} className="relative rounded-xl border border-border bg-card p-6" style={{ boxShadow: "var(--shadow-soft)" }}>
                <div className="absolute -top-3 -left-3 flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
                  {i + 1}
                </div>
                <f.icon className="h-7 w-7 text-primary" />
                <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Built for Africa */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-primary">Built for Africa</div>
            <h2 className="mt-3 text-4xl font-bold tracking-tight text-foreground">
              From Lagos to Nairobi — credentials that travel.
            </h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              African graduates lose opportunities every year to slow, paper-based verification and outright forgery. CertiChain gives institutions an affordable way to issue credentials that any employer — local or international — can verify instantly.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {[
                { icon: Lock, t: "Tamper-proof by design", d: "Once on Avalanche, a record cannot be altered or deleted." },
                { icon: Globe2, t: "Globally verifiable", d: "No paperwork, no embassy visits, no phone tag with registrars." },
                { icon: ShieldCheck, t: "Low cost per certificate", d: "Avalanche fees keep institutional budgets in mind." },
              ].map((item) => (
                <li key={item.t} className="flex gap-3">
                  <item.icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <div>
                    <div className="font-medium text-foreground">{item.t}</div>
                    <div className="text-muted-foreground">{item.d}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-border bg-card p-8" style={{ boxShadow: "var(--shadow-soft)" }}>
            <div className="text-xs uppercase tracking-wider text-muted-foreground">Trusted by</div>
            <div className="mt-4 grid grid-cols-2 gap-4">
              {["Universities", "Polytechnics", "Bootcamps", "Training NGOs"].map((x) => (
                <div key={x} className="rounded-lg border border-border bg-background p-4 text-center text-sm font-medium">
                  {x}
                </div>
              ))}
            </div>
            <div className="mt-6 grid grid-cols-3 gap-4 border-t border-border pt-6 text-center">
              <div>
                <div className="font-display text-3xl font-bold text-primary">{"<2s"}</div>
                <div className="text-xs text-muted-foreground mt-1">Verification</div>
              </div>
              <div>
                <div className="font-display text-3xl font-bold text-primary">100%</div>
                <div className="text-xs text-muted-foreground mt-1">Tamper-proof</div>
              </div>
              <div>
                <div className="font-display text-3xl font-bold text-primary">∞</div>
                <div className="text-xs text-muted-foreground mt-1">Lifetime valid</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-20 text-center">
          <h2 className="text-4xl font-bold tracking-tight text-foreground">
            Ready to issue your first on-chain certificate?
          </h2>
          <p className="mt-4 text-muted-foreground">Set up takes under a minute. No wallet required for your students.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="h-12 px-6">
              <Link to="/admin">Open admin dashboard</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 px-6">
              <Link to="/verify">Try verification</Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <span>CertiChain · Anchored on Avalanche</span>
          </div>
          <div>© {new Date().getFullYear()} CertiChain</div>
        </div>
      </footer>
    </div>
  );
}
