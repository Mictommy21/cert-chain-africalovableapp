import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Nav } from "@/components/Nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { generateCertificateId } from "@/lib/blockchain";
import { issueCertificateOnChain, fujiSnowtraceTx } from "@/lib/contract";
import { useWallet } from "@/hooks/use-wallet";
import { toast } from "sonner";
import { Award, Copy, Database, Loader2, LogOut, Plus, ShieldCheck, Trash2, Users, FileText, Search, Lock, ExternalLink, Wallet } from "lucide-react";
import type { Session } from "@supabase/supabase-js";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin dashboard — CertiChain" },
      { name: "description", content: "Issue and manage blockchain-anchored certificates." },
    ],
  }),
  component: AdminPage,
});

type Cert = {
  id: string;
  certificate_id: string;
  student_name: string;
  course: string;
  institution: string | null;
  issue_date: string;
  avalanche_tx_hash: string;
  avalanche_block_number: number;
  created_at: string;
};

function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoadingAuth(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      setIsAdmin(null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) { setIsAdmin(null); return; }
    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", session.user.id)
      .eq("role", "admin")
      .maybeSingle()
      .then(({ data }) => setIsAdmin(!!data));
  }, [session]);

  if (loadingAuth) {
    return (
      <div className="min-h-screen bg-background">
        <Nav />
        <div className="flex items-center justify-center py-32">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (!session) return <AuthScreen />;
  if (isAdmin === null) {
    return (
      <div className="min-h-screen bg-background">
        <Nav />
        <div className="flex items-center justify-center py-32">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }
  if (!isAdmin) return <NotAdminScreen email={session.user.email ?? ""} />;
  return <Dashboard userId={session.user.id} email={session.user.email ?? ""} />;
}

function AuthScreen() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/admin` },
        });
        if (error) throw error;
        toast.success("Account created — you're signed in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Welcome back.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main className="mx-auto max-w-md px-4 sm:px-6 py-16">
        <div className="text-center">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground" style={{ boxShadow: "var(--shadow-elegant)" }}>
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="mt-6 text-3xl font-bold tracking-tight">Admin access</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in to issue and manage certificates. The first account created becomes the admin.
          </p>
        </div>
        <Card className="mt-8 p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5 h-11" />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1.5 h-11" />
            </div>
            <Button type="submit" disabled={loading} className="w-full h-11">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : mode === "signin" ? "Sign in" : "Create admin account"}
            </Button>
            <button
              type="button"
              onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
              className="w-full text-sm text-muted-foreground hover:text-foreground"
            >
              {mode === "signin" ? "First time? Create an admin account" : "Already have an account? Sign in"}
            </button>
          </form>
        </Card>
      </main>
    </div>
  );
}

function NotAdminScreen({ email }: { email: string }) {
  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main className="mx-auto max-w-md px-4 sm:px-6 py-20 text-center">
        <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive text-destructive-foreground">
          <Lock className="h-7 w-7" />
        </div>
        <h1 className="mt-6 text-2xl font-bold">Not an admin</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {email} is signed in but doesn't have admin privileges.
        </p>
        <Button variant="outline" className="mt-6" onClick={() => supabase.auth.signOut()}>
          <LogOut className="h-4 w-4 mr-2" /> Sign out
        </Button>
      </main>
    </div>
  );
}

function Dashboard({ userId, email }: { userId: string; email: string }) {
  const [certs, setCerts] = useState<Cert[]>([]);
  const [loading, setLoading] = useState(true);
  const [issuing, setIssuing] = useState(false);
  const [issueStep, setIssueStep] = useState<string>("");
  const [filter, setFilter] = useState("");
  const [form, setForm] = useState({ student_name: "", course: "", institution: "" });
  const { address, isCorrectNetwork, connect, switchNetwork } = useWallet();

  async function load() {
    setLoading(true);
    const { data, error } = await supabase
      .from("certificates")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setCerts((data ?? []) as Cert[]);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleIssue(e: React.FormEvent) {
    e.preventDefault();
    if (!form.student_name.trim() || !form.course.trim()) return;

    // Ensure wallet + network
    try {
      if (!address) {
        setIssueStep("Connecting wallet…");
        await connect();
      } else if (!isCorrectNetwork) {
        setIssueStep("Switching to Fuji…");
        await switchNetwork();
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Wallet connection failed");
      setIssueStep("");
      return;
    }

    setIssuing(true);
    const certificateId = generateCertificateId();
    const studentName = form.student_name.trim();
    const course = form.course.trim();
    const institution = form.institution.trim() || null;

    try {
      setIssueStep("Awaiting wallet signature…");
      const { txHash, blockNumber } = await issueCertificateOnChain(
        certificateId,
        studentName,
        course,
      );

      setIssueStep("Saving record…");
      const { error } = await supabase.from("certificates").insert({
        certificate_id: certificateId,
        student_name: studentName,
        course,
        institution,
        avalanche_tx_hash: txHash,
        avalanche_block_number: blockNumber,
        issued_by: userId,
      });
      if (error) throw new Error(error.message);

      toast.success("Certificate issued on Avalanche Fuji", {
        description: certificateId,
        action: {
          label: "View tx",
          onClick: () => window.open(fujiSnowtraceTx(txHash), "_blank"),
        },
      });
      setForm({ student_name: "", course: "", institution: "" });
      load();
    } catch (err: unknown) {
      const code = (err as { code?: string | number })?.code;
      const message =
        code === "ACTION_REJECTED" || code === 4001
          ? "Transaction rejected in wallet"
          : err instanceof Error
            ? err.message
            : "Failed to issue certificate";
      toast.error(message);
    } finally {
      setIssuing(false);
      setIssueStep("");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Revoke this certificate? This cannot be undone.")) return;
    const { error } = await supabase.from("certificates").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Certificate revoked");
    load();
  }

  function copyId(certId: string) {
    navigator.clipboard.writeText(certId);
    toast.success("Copied to clipboard");
  }

  const filtered = certs.filter((c) => {
    const q = filter.toLowerCase();
    return !q ||
      c.certificate_id.toLowerCase().includes(q) ||
      c.student_name.toLowerCase().includes(q) ||
      c.course.toLowerCase().includes(q);
  });

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-primary">Admin dashboard</div>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">Certificates</h1>
            <p className="mt-1 text-sm text-muted-foreground">Signed in as {email}</p>
          </div>
          <Button variant="outline" onClick={() => supabase.auth.signOut()}>
            <LogOut className="h-4 w-4 mr-2" /> Sign out
          </Button>
        </div>

        {/* Stats */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Stat icon={FileText} label="Total issued" value={certs.length.toString()} />
          <Stat icon={Users} label="Unique students" value={new Set(certs.map(c => c.student_name.toLowerCase())).size.toString()} />
          <Stat icon={Database} label="On-chain records" value={certs.length.toString()} accent />
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-5">
          {/* Issue form */}
          <Card className="lg:col-span-2 p-6 h-fit">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Plus className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-semibold">Issue certificate</h2>
                <p className="text-xs text-muted-foreground">Anchored to Avalanche on submit</p>
              </div>
            </div>
            <form onSubmit={handleIssue} className="mt-6 space-y-4">
              <div>
                <Label htmlFor="sn">Student name</Label>
                <Input id="sn" required value={form.student_name} onChange={(e) => setForm({ ...form, student_name: e.target.value })} className="mt-1.5 h-11" placeholder="Amara Okonkwo" />
              </div>
              <div>
                <Label htmlFor="co">Course</Label>
                <Input id="co" required value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} className="mt-1.5 h-11" placeholder="Full-Stack Web Development" />
              </div>
              <div>
                <Label htmlFor="in">Institution <span className="text-muted-foreground font-normal">(optional)</span></Label>
                <Input id="in" value={form.institution} onChange={(e) => setForm({ ...form, institution: e.target.value })} className="mt-1.5 h-11" placeholder="University of Lagos" />
              </div>
              {!address && (
                <div className="rounded-md border border-border bg-secondary/60 p-3 text-xs text-muted-foreground flex items-center gap-2">
                  <Wallet className="h-3.5 w-3.5" /> Connect Core Wallet to sign on-chain.
                </div>
              )}
              {address && !isCorrectNetwork && (
                <div className="rounded-md border border-destructive/50 bg-destructive/10 p-3 text-xs text-destructive flex items-center gap-2">
                  Wrong network — you'll be prompted to switch to Avalanche Fuji.
                </div>
              )}
              <Button type="submit" disabled={issuing} className="w-full h-11">
                {issuing ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> {issueStep || "Anchoring on Avalanche…"}</> : <><Award className="h-4 w-4 mr-2" /> Issue & anchor on Fuji</>}
              </Button>
            </form>
          </Card>

          {/* List */}
          <div className="lg:col-span-3 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Search by name, course, or ID…"
                className="pl-10 h-11"
              />
            </div>

            {loading ? (
              <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
            ) : filtered.length === 0 ? (
              <Card className="p-12 text-center">
                <FileText className="h-10 w-10 mx-auto text-muted-foreground/50" />
                <p className="mt-3 font-medium">No certificates yet</p>
                <p className="mt-1 text-sm text-muted-foreground">Issue your first one using the form.</p>
              </Card>
            ) : (
              <div className="space-y-3">
                {filtered.map((c) => (
                  <Card key={c.id} className="p-5 hover:border-primary/50 transition-colors">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-display font-semibold text-foreground">{c.student_name}</span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-semibold text-success uppercase tracking-wider">
                            <ShieldCheck className="h-3 w-3" /> On-chain
                          </span>
                        </div>
                        <div className="mt-0.5 text-sm text-muted-foreground">{c.course}{c.institution ? ` · ${c.institution}` : ""}</div>
                        <button
                          onClick={() => copyId(c.certificate_id)}
                          className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-secondary px-2 py-1 font-mono text-xs hover:bg-accent transition-colors"
                        >
                          {c.certificate_id} <Copy className="h-3 w-3" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-right text-xs text-muted-foreground">
                          <div>{new Date(c.issue_date).toLocaleDateString()}</div>
                          <div className="font-mono mt-0.5">Block #{c.avalanche_block_number.toLocaleString()}</div>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(c.id)} className="text-muted-foreground hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2 text-[11px] font-mono text-muted-foreground">
                      <span className="truncate">tx: {c.avalanche_tx_hash}</span>
                      <a
                        href={fujiSnowtraceTx(c.avalanche_tx_hash)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 inline-flex items-center gap-1 text-primary hover:underline"
                      >
                        Snowtrace <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function Stat({ icon: Icon, label, value, accent }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string; accent?: boolean }) {
  return (
    <Card className="p-5 flex items-center gap-4">
      <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${accent ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
        <div className="font-display text-2xl font-bold">{value}</div>
      </div>
    </Card>
  );
}
