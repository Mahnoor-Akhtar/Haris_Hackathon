import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";
import { CATEGORY_LABEL } from "@/lib/format";

const search = z.object({ mode: z.enum(["signin", "signup"]).optional() });

export const Route = createFileRoute("/auth")({
  validateSearch: search,
  head: () => ({ meta: [{ title: "Sign in — FairGig" }, { name: "description", content: "Sign in or create your FairGig worker account." }] }),
  component: AuthPage,
});

function AuthPage() {
  const { mode: initial } = Route.useSearch();
  const [mode, setMode] = useState<"signin" | "signup">(initial ?? "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [city, setCity] = useState("Lahore");
  const [category, setCategory] = useState("ride_hailing");
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { if (user) navigate({ to: "/dashboard" }); }, [user, navigate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: {
            emailRedirectTo: `${window.location.origin}/dashboard`,
            data: { display_name: name || email.split("@")[0], city, category },
          },
        });
        if (error) throw error;
        toast.success("Account created. Welcome to FairGig.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err: any) {
      toast.error(err.message ?? "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between border-r-2 border-foreground bg-foreground p-10 text-background lg:flex">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-background font-display text-sm font-bold text-foreground">FG</span>
          <span className="font-display text-lg font-bold">FairGig</span>
        </Link>
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-background/60">Worker-first</p>
          <h2 className="mt-3 font-display text-4xl font-bold leading-tight">
            The receipt the platforms<br/>
            <span className="text-accent">won&rsquo;t give you.</span>
          </h2>
          <p className="mt-4 max-w-md text-background/70">Log every shift. Verify your earnings. Generate proof of income on demand.</p>
        </div>
        <p className="font-mono text-[11px] uppercase tracking-widest text-background/50">SOFTEC 2026 · FAST-NU</p>
      </div>

      <div className="flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-6 flex items-center gap-1 rounded-md border border-border bg-secondary p-1 text-sm">
            <button onClick={() => setMode("signin")} className={`flex-1 rounded px-3 py-1.5 font-medium ${mode==="signin"?"bg-background shadow":""}`}>Sign in</button>
            <button onClick={() => setMode("signup")} className={`flex-1 rounded px-3 py-1.5 font-medium ${mode==="signup"?"bg-background shadow":""}`}>Create account</button>
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight">{mode==="signup" ? "Join FairGig" : "Welcome back"}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{mode==="signup" ? "Start logging shifts in under a minute." : "Sign in to your worker account."}</p>

          <form onSubmit={submit} className="mt-6 space-y-3">
            {mode === "signup" && (
              <>
                <Field label="Display name">
                  <input value={name} onChange={(e)=>setName(e.target.value)} className="input" placeholder="e.g. Asma R." />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="City">
                    <input value={city} onChange={(e)=>setCity(e.target.value)} className="input" placeholder="Lahore" required />
                  </Field>
                  <Field label="Category">
                    <select value={category} onChange={(e)=>setCategory(e.target.value)} className="input">
                      {Object.entries(CATEGORY_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                  </Field>
                </div>
              </>
            )}
            <Field label="Email">
              <input type="email" required value={email} onChange={(e)=>setEmail(e.target.value)} className="input" autoComplete="email" />
            </Field>
            <Field label="Password">
              <input type="password" required minLength={6} value={password} onChange={(e)=>setPassword(e.target.value)} className="input" autoComplete={mode==="signup"?"new-password":"current-password"} />
            </Field>
            <button disabled={loading} type="submit" className="mt-2 w-full rounded-md bg-foreground px-4 py-2.5 text-sm font-semibold text-background hover:bg-accent hover:text-accent-foreground disabled:opacity-50">
              {loading ? "Please wait…" : mode==="signup" ? "Create account" : "Sign in"}
            </button>
          </form>

          <p className="mt-6 text-xs text-muted-foreground">
            By creating an account you agree FairGig will store your shift logs privately and never share them with platforms.
          </p>
        </div>
      </div>

      <style>{`.input{width:100%;border:1px solid var(--input);background:var(--card);border-radius:0.375rem;padding:0.55rem 0.7rem;font-size:0.875rem;outline:none}.input:focus{border-color:var(--ring);box-shadow:0 0 0 3px color-mix(in oklab,var(--ring) 25%,transparent)}`}</style>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}
