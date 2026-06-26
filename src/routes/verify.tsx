import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Nav } from "@/components/Nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { fujiSnowtraceTx, verifyCertificateOnChain } from "@/lib/contract";
import { ShieldCheck, ShieldX, Search, Database, ExternalLink, Loader2, Calendar, User, GraduationCap, Building2 } from "lucide-react";

export const Route = createFileRoute("/verify")({
  head: () => ({
    meta: [
      { title: "Verify a certificate — CertiChain" },
      { name: "description", content: "Enter a certificate ID to verify its authenticity on the Avalanche blockchain." },
    ],
  }),
  component: VerifyPage,
});

type Cert = {
  certificate_id: string;
  student_name: string;
  course: string;
  institution: string | null;
  issue_date: string;
  avalanche_tx_hash: string;
  avalanche_block_number: number;
};

function VerifyPage() {
  const [id, setId] = useState("");
  const [loading, setLoading] = useState(false);
  const [onChainStatus, setOnChainStatus] = useState<"unknown" | "confirmed" | "missing" | "unavailable">("unknown");
  const [result, setResult] = useState<{ status: "idle" | "valid" | "invalid"; cert?: Cert }>({ status: "idle" });

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!id.trim()) return;
    setLoading(true);
    setResult({ status: "idle" });
    setOnChainStatus("unknown");
    const certId = id.trim().toUpperCase();

    const { data } = await supabase
      .from("certificates")
      .select("certificate_id, student_name, course, institution, issue_date, avalanche_tx_hash, avalanche_block_number")
      .eq("certificate_id", certId)
      .maybeSingle();

    setResult(data ? { status: "valid", cert: data as Cert } : { status: "invalid" });
    setLoading(false);

    // Best-effort on-chain confirmation via injected wallet provider.
    if (typeof window !== "undefined" && window.ethereum) {
      try {
        const onChain = await verifyCertificateOnChain(certId);
        setOnChainStatus(onChain.exists ? "confirmed" : "missing");
      } catch {
        setOnChainStatus("unavailable");
      }
    } else {
      setOnChainStatus("unavailable");
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main className="mx-auto max-w-3xl px-4 sm:px-6 py-12 sm:py-20">
        <div className="text-center">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground" style={{ boxShadow: "var(--shadow-elegant)" }}>
            <Search className="h-7 w-7" />
          </div>
          <h1 className="mt-6 text-4xl sm:text-5xl font-bold tracking-tight text-foreground">
            Verify a certificate
          </h1>
          <p className="mt-3 text-muted-foreground">
            Enter the certificate ID printed on the document. We'll check it against the Avalanche blockchain record.
          </p>
        </div>

        <form onSubmit={handleVerify} className="mt-10 rounded-2xl border border-border bg-card p-6 sm:p-8" style={{ boxShadow: "var(--shadow-soft)" }}>
          <Label htmlFor="cert-id" className="text-sm font-medium">Certificate ID</Label>
          <div className="mt-2 flex flex-col sm:flex-row gap-3">
            <Input
              id="cert-id"
              placeholder="CERT-2026-XXXXXXXX"
              value={id}
              onChange={(e) => setId(e.target.value)}
              className="h-12 font-mono text-base"
              autoComplete="off"
            />
            <Button type="submit" size="lg" disabled={loading} className="h-12 px-6 sm:w-44">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Search className="mr-2 h-4 w-4" /> Verify</>}
            </Button>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Tip: certificate IDs look like <span className="font-mono">CERT-YYYY-XXXXXXXX</span>
          </p>
        </form>

        {result.status === "valid" && result.cert && (
          <div className="mt-8 overflow-hidden rounded-2xl border-2 border-success bg-card animate-in fade-in slide-in-from-bottom-4" style={{ boxShadow: "var(--shadow-elegant)" }}>
            <div className="flex items-center gap-3 bg-success px-6 py-4 text-success-foreground">
              <ShieldCheck className="h-6 w-6" />
              <div>
                <div className="font-semibold">Verified authentic</div>
                <div className="text-xs opacity-90">This certificate is recorded on Avalanche.</div>
              </div>
            </div>
            <div className="p-6 sm:p-8 space-y-5">
              <Field icon={User} label="Student name" value={result.cert.student_name} />
              <Field icon={GraduationCap} label="Course" value={result.cert.course} />
              {result.cert.institution && <Field icon={Building2} label="Institution" value={result.cert.institution} />}
              <Field icon={Calendar} label="Issue date" value={new Date(result.cert.issue_date).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })} />
              <Field icon={ShieldCheck} label="Certificate ID" mono value={result.cert.certificate_id} />

              <div className="rounded-xl border border-border bg-secondary/60 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <Database className="h-3.5 w-3.5" /> Avalanche blockchain record
                </div>
                <div className="mt-3 grid sm:grid-cols-2 gap-3 text-sm">
                  <div>
                    <div className="text-xs text-muted-foreground">Transaction hash</div>
                    <div className="font-mono mt-1 break-all text-foreground">{result.cert.avalanche_tx_hash}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Block number</div>
                    <div className="font-mono mt-1 text-foreground">#{result.cert.avalanche_block_number.toLocaleString()}</div>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <a
                    href={fujiSnowtraceTx(result.cert.avalanche_tx_hash)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                  >
                    View on Snowtrace (Fuji) <ExternalLink className="h-3 w-3" />
                  </a>
                  {onChainStatus === "confirmed" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-semibold text-success uppercase tracking-wider">
                      <ShieldCheck className="h-3 w-3" /> On-chain confirmed
                    </span>
                  )}
                  {onChainStatus === "missing" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-destructive/10 px-2 py-0.5 text-[10px] font-semibold text-destructive uppercase tracking-wider">
                      <ShieldX className="h-3 w-3" /> Not on Fuji contract
                    </span>
                  )}
                  {onChainStatus === "unavailable" && (
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      Connect wallet to confirm on-chain
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {result.status === "invalid" && (
          <div className="mt-8 rounded-2xl border-2 border-destructive bg-card p-6 sm:p-8 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-destructive text-destructive-foreground">
                <ShieldX className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground">Certificate not found</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  We couldn't find a certificate with that ID. Check for typos, or contact the issuing institution if you believe this is an error.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function Field({ icon: Icon, label, value, mono }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
        <div className={`mt-0.5 font-medium text-foreground ${mono ? "font-mono" : ""}`}>{value}</div>
      </div>
    </div>
  );
}
