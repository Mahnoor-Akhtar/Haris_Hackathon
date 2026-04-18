import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { ProtectedShell } from "@/components/ProtectedShell";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, CartesianGrid, Legend } from "recharts";
import { format, subDays, eachDayOfInterval, parseISO } from "date-fns";
import { PKR, NUM, PCT } from "@/lib/format";
import { ArrowRight } from "lucide-react";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — FairGig" }] }),
  component: () => <ProtectedShell><Dashboard /></ProtectedShell>,
});

type ShiftRow = {
  id: string; shift_date: string; hours_worked: number; gross_earned: number;
  platform_deductions: number; net_received: number; verification_status: string;
  platform: { name: string; slug: string } | null;
};

function Dashboard() {
  const { user } = useAuth();
  const [shifts, setShifts] = useState<ShiftRow[]>([]);
  const [profile, setProfile] = useState<{ display_name: string; city: string | null; category: string | null } | null>(null);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const since = format(subDays(new Date(), 90), "yyyy-MM-dd");
    const [{ data: s }, { data: p }] = await Promise.all([
      supabase.from("shifts").select("id, shift_date, hours_worked, gross_earned, platform_deductions, net_received, verification_status, platform:platforms(name,slug)").gte("shift_date", since).order("shift_date", { ascending: true }),
      supabase.from("profiles").select("display_name,city,category").eq("id", user.id).maybeSingle(),
    ]);
    setShifts((s as any) ?? []);
    setProfile(p as any);
    if (p?.city && p?.category) {
      const from = format(subDays(new Date(), 30), "yyyy-MM-dd");
      const to = format(new Date(), "yyyy-MM-dd");
      const { data: stat } = await supabase.rpc("get_city_category_stats", {
        _city: p.city, _category: p.category as any, _from: from, _to: to,
      });
      setStats(stat?.[0] ?? null);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const k = useMemo(() => {
    const last30 = shifts.filter(s => s.shift_date >= format(subDays(new Date(), 30), "yyyy-MM-dd"));
    const totalNet = last30.reduce((a, s) => a + Number(s.net_received), 0);
    const totalGross = last30.reduce((a, s) => a + Number(s.gross_earned), 0);
    const totalDed = last30.reduce((a, s) => a + Number(s.platform_deductions), 0);
    const totalHrs = last30.reduce((a, s) => a + Number(s.hours_worked), 0);
    return {
      shifts: last30.length,
      net: totalNet,
      gross: totalGross,
      hourly: totalHrs > 0 ? totalNet / totalHrs : 0,
      commissionPct: totalGross > 0 ? (totalDed / totalGross) * 100 : 0,
    };
  }, [shifts]);

  // Trend chart
  const trend = useMemo(() => {
    const days = eachDayOfInterval({ start: subDays(new Date(), 29), end: new Date() });
    const map = new Map(shifts.map(s => [s.shift_date, s]));
    return days.map(d => {
      const key = format(d, "yyyy-MM-dd");
      const dayShifts = shifts.filter(s => s.shift_date === key);
      const net = dayShifts.reduce((a, s) => a + Number(s.net_received), 0);
      const hrs = dayShifts.reduce((a, s) => a + Number(s.hours_worked), 0);
      return { date: format(d, "MMM d"), net, hrs };
    });
  }, [shifts]);

  // Commission per platform (last 30d)
  const platformCommission = useMemo(() => {
    const by = new Map<string, { gross: number; ded: number }>();
    shifts.forEach(s => {
      const name = s.platform?.name ?? "Unknown";
      const cur = by.get(name) ?? { gross: 0, ded: 0 };
      cur.gross += Number(s.gross_earned);
      cur.ded += Number(s.platform_deductions);
      by.set(name, cur);
    });
    return Array.from(by.entries()).map(([name, v]) => ({
      name, commissionPct: v.gross > 0 ? (v.ded / v.gross) * 100 : 0,
    }));
  }, [shifts]);

  const compare = stats?.median_hourly_rate ? ((k.hourly - Number(stats.median_hourly_rate)) / Number(stats.median_hourly_rate)) * 100 : null;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Worker dashboard · last 30 days</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">Hi, {profile?.display_name ?? "worker"}.</h1>
          <p className="mt-1 text-sm text-muted-foreground">{profile?.city ?? "Set your city"} · {profile?.category ?? "Set your category"}</p>
        </div>
        <div className="flex gap-2">
          <Link to="/shifts" className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-2 text-sm font-medium hover:bg-secondary">Log shift <ArrowRight className="h-3.5 w-3.5" /></Link>
          <Link to="/certificate" className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-2 text-sm font-semibold text-background hover:bg-accent hover:text-accent-foreground">Certificate</Link>
        </div>
      </div>

      <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Net earnings" value={PKR(k.net)} sub={`${k.shifts} shifts`} />
        <Kpi label="Effective hourly" value={PKR(k.hourly)} sub={compare!=null ? `${compare>=0?"+":""}${NUM(compare,0)}% vs city median` : "Need 3+ workers in your zone"} tone={compare!=null ? (compare>=0?"good":"warn") : "muted"} />
        <Kpi label="Commission rate" value={PCT(k.commissionPct)} sub="Platform deductions / gross" />
        <Kpi label="Verified shifts" value={`${shifts.filter(s=>s.verification_status==="verified").length} / ${shifts.length}`} sub="Across last 90 days" />
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border-2 border-foreground bg-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold">Net earnings · last 30 days</h3>
            <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">PKR / day</span>
          </div>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" stroke="var(--muted-foreground)" fontSize={11} interval={4} />
                <YAxis stroke="var(--muted-foreground)" fontSize={11} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "2px solid var(--ink)", borderRadius: 8 }} />
                <Line type="monotone" dataKey="net" stroke="var(--accent)" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border-2 border-foreground bg-card p-5">
          <h3 className="font-display text-lg font-bold">Commission by platform</h3>
          <p className="mt-1 text-xs text-muted-foreground">Deductions as % of gross</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={platformCommission} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={11} />
                <YAxis stroke="var(--muted-foreground)" fontSize={11} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "2px solid var(--ink)", borderRadius: 8 }} />
                <Bar dataKey="commissionPct" fill="var(--ink)" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="mt-8 rounded-xl border-2 border-foreground bg-secondary/40 p-5">
        <h3 className="font-display text-lg font-bold">City-wide median (last 30d)</h3>
        <p className="mt-1 text-xs text-muted-foreground">{profile?.city} · {profile?.category} · k-anonymous: shown only when ≥3 workers contributed.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Mini label="Median hourly" value={PKR(stats?.median_hourly_rate ? Number(stats.median_hourly_rate) : null)} />
          <Mini label="Median net / shift" value={PKR(stats?.median_net_per_shift ? Number(stats.median_net_per_shift) : null)} />
          <Mini label="Median commission" value={PCT(stats?.median_commission_pct ? Number(stats.median_commission_pct) : null)} />
        </div>
        {!stats?.median_hourly_rate && (
          <p className="mt-4 font-mono text-xs text-muted-foreground">
            Not enough peers logged in your city/category yet to compute aggregates. Invite a few colleagues.
          </p>
        )}
      </section>

      {loading && <p className="mt-6 font-mono text-sm text-muted-foreground">Loading…</p>}
    </div>
  );
}

function Kpi({ label, value, sub, tone = "muted" }: { label: string; value: string; sub?: string; tone?: "good" | "warn" | "muted" }) {
  const subColor = tone === "good" ? "text-success" : tone === "warn" ? "text-destructive" : "text-muted-foreground";
  return (
    <div className="rounded-xl border-2 border-foreground bg-card p-5">
      <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="kpi mt-2 text-foreground">{value}</div>
      {sub && <div className={`mt-1 font-mono text-xs ${subColor}`}>{sub}</div>}
    </div>
  );
}
function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-2xl font-bold tabular-nums">{value}</div>
    </div>
  );
}
