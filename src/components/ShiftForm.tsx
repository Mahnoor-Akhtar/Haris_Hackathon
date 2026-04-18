import { useEffect, useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import Papa from "papaparse";
import type { Database } from "@/integrations/supabase/types";

type Platform = Database["public"]["Tables"]["platforms"]["Row"];

export function ShiftForm({ onSaved }: { onSaved: () => void }) {
  const { user } = useAuth();
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [profile, setProfile] = useState<{ city: string | null; category: string | null }>({ city: null, category: null });
  const [form, setForm] = useState({
    platform_id: "",
    shift_date: new Date().toISOString().slice(0, 10),
    hours_worked: "",
    gross_earned: "",
    platform_deductions: "",
    net_received: "",
    notes: "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const csvRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    supabase.from("platforms").select("*").order("name").then(({ data }) => {
      if (data) {
        setPlatforms(data);
        setForm((f) => ({ ...f, platform_id: f.platform_id || data[0]?.id || "" }));
      }
    });
    if (user) {
      supabase.from("profiles").select("city,category").eq("id", user.id).maybeSingle().then(({ data }) => {
        if (data) setProfile({ city: data.city, category: data.category });
      });
    }
  }, [user]);

  async function uploadScreenshot(): Promise<string | null> {
    if (!file || !user) return null;
    const path = `${user.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const { error } = await supabase.storage.from("earnings-screenshots").upload(path, file);
    if (error) { toast.error(`Upload failed: ${error.message}`); return null; }
    return path;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    try {
      const screenshot_path = file ? await uploadScreenshot() : null;
      const { error } = await supabase.from("shifts").insert({
        user_id: user.id,
        platform_id: form.platform_id,
        shift_date: form.shift_date,
        hours_worked: Number(form.hours_worked),
        gross_earned: Number(form.gross_earned),
        platform_deductions: Number(form.platform_deductions || 0),
        net_received: Number(form.net_received),
        notes: form.notes || null,
        city: profile.city,
        category: (profile.category as any) ?? null,
        screenshot_path,
        verification_status: screenshot_path ? "pending" : "unverified",
      });
      if (error) throw error;
      toast.success(screenshot_path ? "Shift logged. Screenshot queued for review." : "Shift logged.");
      setForm({ ...form, hours_worked: "", gross_earned: "", platform_deductions: "", net_received: "", notes: "" });
      setFile(null);
      onSaved();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleCSV(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f || !user) return;
    Papa.parse<Record<string, string>>(f, {
      header: true, skipEmptyLines: true,
      complete: async (res) => {
        const platformBySlug = Object.fromEntries(platforms.map(p => [p.slug, p.id]));
        const platformByName = Object.fromEntries(platforms.map(p => [p.name.toLowerCase(), p.id]));
        const rows = res.data.map((r) => {
          const key = (r.platform || "").toLowerCase().trim();
          const pid = platformBySlug[key] || platformByName[key] || platforms.find(p=>p.slug==="other")?.id;
          if (!pid) return null;
          return {
            user_id: user.id,
            platform_id: pid,
            shift_date: r.date || r.shift_date,
            hours_worked: Number(r.hours || r.hours_worked || 0),
            gross_earned: Number(r.gross || r.gross_earned || 0),
            platform_deductions: Number(r.deductions || r.platform_deductions || 0),
            net_received: Number(r.net || r.net_received || 0),
            notes: r.notes || null,
            city: profile.city,
            category: (profile.category as any) ?? null,
          };
        }).filter(Boolean) as any[];
        if (!rows.length) { toast.error("No valid rows found."); return; }
        const { error } = await supabase.from("shifts").insert(rows);
        if (error) toast.error(error.message); else toast.success(`Imported ${rows.length} shifts.`);
        if (csvRef.current) csvRef.current.value = "";
        onSaved();
      },
    });
  }

  return (
    <form onSubmit={submit} className="rounded-xl border-2 border-foreground bg-card p-5 shadow-[4px_4px_0_0_var(--ink)]">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-xl font-bold">Log a shift</h3>
        <label className="cursor-pointer rounded-md border border-border bg-secondary px-3 py-1.5 text-xs font-medium hover:bg-background">
          Bulk CSV import
          <input ref={csvRef} type="file" accept=".csv" className="hidden" onChange={handleCSV} />
        </label>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">CSV columns: <code className="font-mono">platform,date,hours,gross,deductions,net,notes</code></p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Field label="Platform">
          <select required value={form.platform_id} onChange={(e)=>setForm({...form, platform_id: e.target.value})} className="input">
            {platforms.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </Field>
        <Field label="Shift date">
          <input required type="date" value={form.shift_date} onChange={(e)=>setForm({...form, shift_date: e.target.value})} className="input" />
        </Field>
        <Field label="Hours worked">
          <input required type="number" step="0.25" min="0" value={form.hours_worked} onChange={(e)=>setForm({...form, hours_worked: e.target.value})} className="input" />
        </Field>
        <Field label="Gross earned (PKR)">
          <input required type="number" step="0.01" min="0" value={form.gross_earned} onChange={(e)=>setForm({...form, gross_earned: e.target.value})} className="input" />
        </Field>
        <Field label="Platform deductions (PKR)">
          <input type="number" step="0.01" min="0" value={form.platform_deductions} onChange={(e)=>setForm({...form, platform_deductions: e.target.value})} className="input" />
        </Field>
        <Field label="Net received (PKR)">
          <input required type="number" step="0.01" min="0" value={form.net_received} onChange={(e)=>setForm({...form, net_received: e.target.value})} className="input" />
        </Field>
        <Field label="Screenshot (optional)" className="sm:col-span-2">
          <input type="file" accept="image/*" onChange={(e)=>setFile(e.target.files?.[0] || null)} className="input" />
          <p className="mt-1 text-xs text-muted-foreground">Upload your in-app earnings screen for verification.</p>
        </Field>
        <Field label="Notes" className="sm:col-span-2">
          <input value={form.notes} onChange={(e)=>setForm({...form, notes: e.target.value})} className="input" placeholder="Optional notes" />
        </Field>
      </div>

      <button disabled={busy} className="mt-4 w-full rounded-md bg-foreground px-4 py-2.5 text-sm font-semibold text-background hover:bg-accent hover:text-accent-foreground disabled:opacity-50 sm:w-auto">
        {busy ? "Saving…" : "Save shift"}
      </button>

      <style>{`.input{width:100%;border:1px solid var(--input);background:var(--card);border-radius:0.375rem;padding:0.5rem 0.65rem;font-size:0.875rem;outline:none}.input:focus{border-color:var(--ring);box-shadow:0 0 0 3px color-mix(in oklab,var(--ring) 25%,transparent)}`}</style>
    </form>
  );
}

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}
