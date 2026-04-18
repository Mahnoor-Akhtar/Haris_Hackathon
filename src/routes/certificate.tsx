import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { ProtectedShell } from "@/components/ProtectedShell";
import { PKR, NUM, CATEGORY_LABEL } from "@/lib/format";
import { format, subDays } from "date-fns";
import { Printer } from "lucide-react";

export const Route = createFileRoute("/certificate")({
  head: () => ({ meta: [{ title: "Income Certificate — FairGig" }] }),
  component: () => <ProtectedShell><CertificatePage /></ProtectedShell>,
});

function CertificatePage() {
  const { user } = useAuth();
  const [from, setFrom] = useState(format(subDays(new Date(), 90), "yyyy-MM-dd"));
  const [to, setTo] = useState(format(new Date(), "yyyy-MM-dd"));
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [shifts, setShifts] = useState<any[]>([]);

  const load = useCallback(async () => {
    if (!user) return;
    const [{ data: p }, { data: s }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      supabase.from("shifts").select("*, platform:platforms(name)").gte("shift_date", from).lte("shift_date", to).order("shift_date"),
    ]);
    setProfile(p);
    setShifts(s ?? []);
  }, [user, from, to]);
  useEffect(() => { load(); }, [load]);

  const filtered = verifiedOnly ? shifts.filter(s => s.verification_status === "verified") : shifts;
  const totals = useMemo(() => {
    const gross = filtered.reduce((a,s)=>a+Number(s.gross_earned),0);
    const ded = filtered.reduce((a,s)=>a+Number(s.platform_deductions),0);
    const net = filtered.reduce((a,s)=>a+Number(s.net_received),0);
    const hrs = filtered.reduce((a,s)=>a+Number(s.hours_worked),0);
    const platforms = Array.from(new Set(filtered.map(s => s.platform?.name).filter(Boolean)));
    const verifiedCount = filtered.filter(s=>s.verification_status==="verified").length;
    return { gross, ded, net, hrs, platforms, verifiedCount, count: filtered.length };
  }, [filtered]);

  return (
    <div>
      <div className="no-print mb-6 flex flex-wrap items-end gap-3 rounded-xl border-2 border-foreground bg-card p-4">
        <Field label="From"><input type="date" value={from} onChange={e=>setFrom(e.target.value)} className="input"/></Field>
        <Field label="To"><input type="date" value={to} onChange={e=>setTo(e.target.value)} className="input"/></Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={verifiedOnly} onChange={e=>setVerifiedOnly(e.target.checked)} />
          Verified shifts only
        </label>
        <div className="ml-auto">
          <button onClick={()=>window.print()} className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-4 py-2 text-sm font-semibold text-background hover:bg-accent hover:text-accent-foreground">
            <Printer className="h-4 w-4" /> Print / Save PDF
          </button>
        </div>
        <style>{`.input{border:1px solid var(--input);background:var(--card);border-radius:0.375rem;padding:0.4rem 0.55rem;font-size:0.875rem}`}</style>
      </div>

      <article className="print-page mx-auto max-w-3xl rounded-xl border-2 border-foreground bg-card p-10 shadow-[6px_6px_0_0_var(--ink)]">
        <header className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-md bg-foreground font-display text-sm font-bold text-background">FG</span>
              <span className="font-display text-xl font-bold">FairGig</span>
            </div>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Income certificate</p>
            <h1 className="font-display text-3xl font-bold tracking-tight">{profile?.display_name ?? "Worker"}</h1>
            <p className="text-sm text-muted-foreground">{profile?.city ?? "—"} · {profile?.category ? CATEGORY_LABEL[profile.category] : "—"}</p>
          </div>
          <div className="text-right">
            <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Period</div>
            <div className="font-display text-base font-semibold">{format(new Date(from), "MMM d, yyyy")} — {format(new Date(to), "MMM d, yyyy")}</div>
            <div className="mt-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Issued</div>
            <div className="font-mono text-xs">{format(new Date(), "MMM d, yyyy")}</div>
          </div>
        </header>

        <div className="rule-thick mt-6" />

        <section className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Stat label="Shifts" value={String(totals.count)} />
          <Stat label="Hours" value={NUM(totals.hrs, 1)} />
          <Stat label="Gross" value={PKR(totals.gross)} />
          <Stat label="Net" value={PKR(totals.net)} highlight />
        </section>

        <section className="mt-8">
          <h2 className="font-display text-lg font-bold">Summary</h2>
          <table className="mt-3 w-full text-sm">
            <tbody>
              <Tr label="Platforms" value={totals.platforms.join(" · ") || "—"} />
              <Tr label="Average hourly (net)" value={PKR(totals.hrs > 0 ? totals.net / totals.hrs : 0)} />
              <Tr label="Total platform deductions" value={PKR(totals.ded)} />
              <Tr label="Effective commission rate" value={totals.gross > 0 ? `${NUM((totals.ded/totals.gross)*100,1)}%` : "—"} />
              <Tr label="Verified shifts" value={`${totals.verifiedCount} of ${totals.count}`} />
            </tbody>
          </table>
        </section>

        <section className="mt-8">
          <h2 className="font-display text-lg font-bold">Shift log</h2>
          <table className="mt-3 w-full text-xs">
            <thead className="text-left font-mono uppercase tracking-widest text-muted-foreground">
              <tr><th className="py-1">Date</th><th>Platform</th><th className="text-right">Hours</th><th className="text-right">Gross</th><th className="text-right">Net</th><th>Status</th></tr>
            </thead>
            <tbody>
              {filtered.map(s => (
                <tr key={s.id} className="border-t border-border">
                  <td className="py-1.5">{format(new Date(s.shift_date), "MMM d")}</td>
                  <td>{s.platform?.name}</td>
                  <td className="text-right tabular-nums">{s.hours_worked}</td>
                  <td className="text-right tabular-nums">{PKR(Number(s.gross_earned))}</td>
                  <td className="text-right tabular-nums font-semibold">{PKR(Number(s.net_received))}</td>
                  <td className="font-mono uppercase">{s.verification_status}</td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={6} className="py-6 text-center text-muted-foreground">No shifts in this range.</td></tr>}
            </tbody>
          </table>
        </section>

        <footer className="mt-10 border-t border-border pt-4 text-xs text-muted-foreground">
          <p>This certificate is generated by FairGig from self-reported and (where indicated) screenshot-verified earnings logs. FairGig does not have direct API access to gig platforms; verified entries have been reviewed by an independent verifier against an uploaded earnings screenshot.</p>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-widest">FairGig.org · Reference: {user?.id?.slice(0,8)}-{format(new Date(),"yyyyMMdd")}</p>
        </footer>
      </article>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{label}</span>{children}</label>;
}
function Stat({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-lg p-4 ${highlight ? "bg-foreground text-background" : "bg-secondary"}`}>
      <div className={`font-mono text-[10px] uppercase tracking-widest ${highlight ? "text-background/70" : "text-muted-foreground"}`}>{label}</div>
      <div className="mt-1 font-display text-2xl font-bold tabular-nums">{value}</div>
    </div>
  );
}
function Tr({ label, value }: { label: string; value: string }) {
  return <tr className="border-t border-border"><td className="py-2 text-muted-foreground">{label}</td><td className="py-2 text-right font-medium">{value}</td></tr>;
}
