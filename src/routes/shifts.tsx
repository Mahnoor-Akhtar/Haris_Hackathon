import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { ProtectedShell } from "@/components/ProtectedShell";
import { ShiftForm } from "@/components/ShiftForm";
import { PKR, STATUS_LABEL } from "@/lib/format";
import { format } from "date-fns";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";

export const Route = createFileRoute("/shifts")({
  head: () => ({ meta: [{ title: "Shifts — FairGig" }] }),
  component: () => <ProtectedShell><ShiftsPage /></ProtectedShell>,
});

function ShiftsPage() {
  const { user } = useAuth();
  const [rows, setRows] = useState<any[]>([]);
  const load = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase.from("shifts")
      .select("*, platform:platforms(name)")
      .order("shift_date", { ascending: false }).limit(200);
    setRows(data ?? []);
  }, [user]);
  useEffect(() => { load(); }, [load]);

  async function del(id: string) {
    if (!confirm("Delete this shift?")) return;
    const { error } = await supabase.from("shifts").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Deleted"); load(); }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-5">
      <div className="lg:col-span-2"><ShiftForm onSaved={load} /></div>
      <div className="lg:col-span-3">
        <div className="rounded-xl border-2 border-foreground bg-card overflow-hidden">
          <div className="flex items-center justify-between border-b-2 border-foreground bg-secondary px-5 py-3">
            <h3 className="font-display text-lg font-bold">Recent shifts</h3>
            <span className="font-mono text-xs text-muted-foreground">{rows.length} entries</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-background text-left font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                <tr>
                  <th className="px-4 py-2">Date</th><th className="px-4 py-2">Platform</th>
                  <th className="px-4 py-2 text-right">Hours</th><th className="px-4 py-2 text-right">Gross</th>
                  <th className="px-4 py-2 text-right">Net</th><th className="px-4 py-2">Status</th><th />
                </tr>
              </thead>
              <tbody>
                {rows.map(r => (
                  <tr key={r.id} className="border-t border-border">
                    <td className="px-4 py-2 font-mono text-xs">{format(new Date(r.shift_date), "MMM d, yyyy")}</td>
                    <td className="px-4 py-2 font-medium">{r.platform?.name}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{r.hours_worked}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{PKR(Number(r.gross_earned))}</td>
                    <td className="px-4 py-2 text-right font-semibold tabular-nums">{PKR(Number(r.net_received))}</td>
                    <td className="px-4 py-2">
                      <StatusPill status={r.verification_status} />
                    </td>
                    <td className="px-2 py-2">
                      <button onClick={()=>del(r.id)} className="rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive" aria-label="delete">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">No shifts yet — log your first one to the left.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    verified: "border-success text-success",
    pending: "border-warning text-warning-foreground bg-warning/20",
    flagged: "border-destructive text-destructive",
    unverifiable: "border-muted-foreground text-muted-foreground",
    unverified: "border-border text-muted-foreground",
  };
  return <span className={`stamp ${map[status] || ""}`}>{STATUS_LABEL[status] ?? status}</span>;
}
