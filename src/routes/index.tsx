import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, FileText, BarChart3, Upload } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FairGig — Earnings verified. Rights visible." },
      { name: "description", content: "Pakistan's gig workers can log shifts, verify earnings with screenshots, track commission rates, and generate a shareable income certificate for landlords and banks." },
      { property: "og:title", content: "FairGig — Earnings verified. Rights visible." },
      { property: "og:description", content: "Log shifts. Verify earnings. Generate proof of income." },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top bar */}
      <header className="border-b-2 border-foreground/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-foreground font-display text-sm font-bold text-background">FG</span>
            <span className="font-display text-lg font-bold tracking-tight">FairGig</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link to="/auth" className="rounded-md px-3 py-2 text-sm font-medium hover:bg-secondary">Sign in</Link>
            <Link to="/auth" search={{ mode: "signup" }} className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-2 text-sm font-semibold text-background hover:bg-accent hover:text-accent-foreground">
              Get started <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
              SOFTEC 2026 · Labor rights × fintech
            </p>
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mt-4 font-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-7xl"
            >
              Your shifts. <br/>
              <span className="underline-marker">Your earnings.</span> <br/>
              Your proof.
            </motion.h1>
            <p className="mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl">
              Millions of riders, drivers and freelancers in Pakistan earn across multiple platforms with no payslip
              and no protection. FairGig is the receipt the platforms won&rsquo;t give you.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/auth"
                search={{ mode: "signup" }}
                className="inline-flex items-center gap-2 rounded-md bg-foreground px-5 py-3 text-sm font-semibold text-background transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                Start logging shifts <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/auth" className="rounded-md border-2 border-foreground px-5 py-3 text-sm font-semibold hover:bg-foreground hover:text-background">
                I already have an account
              </Link>
            </div>

            <dl className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-3">
              {[
                ["12M+", "gig workers in Pakistan"],
                ["0", "platforms that issue payslips"],
                ["1", "place to keep it all honest"],
              ].map(([n, l]) => (
                <div key={l}>
                  <div className="kpi text-foreground">{n}</div>
                  <div className="mt-1 font-mono text-xs uppercase tracking-wider text-muted-foreground">{l}</div>
                </div>
              ))}
            </dl>
          </div>

          {/* Visual: stylized payslip */}
          <motion.div
            initial={{ opacity: 0, y: 24, rotate: 2 }}
            animate={{ opacity: 1, y: 0, rotate: 1.5 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="relative mx-auto max-w-md">
              <div className="absolute -inset-4 -z-10 rounded-2xl bg-accent/30 blur-2xl" />
              <div className="rounded-xl border-2 border-foreground bg-card p-6 shadow-[6px_6px_0_0_var(--ink)]">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Income Certificate</div>
                    <div className="font-display text-xl font-bold">Asma R.</div>
                  </div>
                  <span className="stamp text-success">✓ Verified</span>
                </div>
                <div className="mt-4 rule-thick" />
                <dl className="mt-4 space-y-3">
                  <Row label="Period" value="Jan – Mar 2026" />
                  <Row label="Platforms" value="Careem · Bykea" />
                  <Row label="Shifts" value="184" />
                  <Row label="Hours" value="612" />
                </dl>
                <div className="mt-6 rounded-lg bg-secondary p-4">
                  <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Net earnings</div>
                  <div className="kpi text-foreground">PKR 248,300</div>
                  <div className="mt-1 font-mono text-xs text-success">23% above city median</div>
                </div>
                <div className="mt-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  <span>FairGig.org</span>
                  <span>Print-friendly</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t-2 border-foreground/90 bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Built for the rider, the driver, the freelancer.</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">Honest about what we can verify. Honest about what we can&rsquo;t.</p>
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Feature icon={<Upload className="h-5 w-5" />} title="Log every shift" body="Platform, hours, gross, deductions, net. Bulk CSV import for power users." />
            <Feature icon={<ShieldCheck className="h-5 w-5" />} title="Screenshot verification" body="Upload your in-app earnings screen. A reviewer confirms or flags it." />
            <Feature icon={<BarChart3 className="h-5 w-5" />} title="See the patterns" body="Effective hourly rate, commission drift, and how you compare to your city." />
            <Feature icon={<FileText className="h-5 w-5" />} title="Print-ready certificate" body="A clean, signed-looking income summary your landlord or bank will accept." />
          </div>
        </div>
      </section>

      {/* Promise */}
      <section className="border-t-2 border-foreground/90">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Our promise</p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl">
                We will never sell your data to a platform.
              </h2>
            </div>
            <div className="space-y-4 text-muted-foreground lg:col-span-7">
              <p>FairGig is owned by no rideshare app, food platform, or marketplace. Aggregate insights are k-anonymous &mdash; we only show city-wide medians when at least three workers contributed.</p>
              <p>Your earnings data is yours. Export it any time. Delete it any time.</p>
              <Link to="/auth" search={{ mode: "signup" }} className="inline-flex items-center gap-1.5 font-semibold text-foreground underline decoration-accent decoration-4 underline-offset-4">
                Create your worker account <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t-2 border-foreground/90 bg-foreground text-background">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
          <div>
            <div className="font-display text-lg font-bold">FairGig</div>
            <p className="font-mono text-xs text-background/60">Built for SOFTEC 2026 — FAST-NU Lahore.</p>
          </div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-background/60">© FairGig · Worker-first by design</p>
        </div>
      </footer>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <dt className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}

function Feature({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="rounded-xl border-2 border-foreground bg-card p-5 transition-transform hover:-translate-y-0.5">
      <div className="grid h-9 w-9 place-items-center rounded-md bg-foreground text-background">{icon}</div>
      <h3 className="mt-4 font-display text-lg font-bold tracking-tight">{title}</h3>
      <p className="mt-1.5 text-sm text-muted-foreground">{body}</p>
    </div>
  );
}
