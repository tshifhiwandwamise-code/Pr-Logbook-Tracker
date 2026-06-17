import Link from "next/link";
import { PathwayTabs } from "./landing/pathway-tabs";

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Hero gradient wash */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[600px] bg-gradient-to-b from-accent-blue/8 via-accent-green/4 to-transparent"
      />

      {/* ── Header ── */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2.5">
          <span className="inline-block h-7 w-7 rounded-md bg-gradient-to-br from-accent-blue to-accent-green" />
          <div className="leading-tight">
            <span className="block text-sm font-bold tracking-tight text-text-primary">
              NPC ProFile
            </span>
            <span className="block text-[10px] text-text-secondary">
              Professional Registration Portfolio
            </span>
          </div>
        </div>
        <nav className="flex items-center gap-4 text-sm">
          <Link
            href="/login"
            className="rounded-md border border-border bg-card px-4 py-2 text-text-primary transition-colors hover:bg-surface"
          >
            Sign in
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-6 pb-32 pt-12 sm:pt-20">
        {/* ── Hero ── */}
        <section>
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-text-secondary">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent-green" />
            For ECSA PrEng, SACPCMP PrCM &amp; PrCPM candidates
          </div>

          <h1 className="mt-6 max-w-4xl text-balance text-5xl font-semibold leading-[1.07] tracking-tight sm:text-6xl">
            Turn project experience into{" "}
            <span className="bg-gradient-to-r from-accent-blue via-accent-green to-accent-amber bg-clip-text text-transparent">
              professional registration evidence.
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-lg text-text-secondary">
            NPC ProFile helps candidate engineers, construction managers, and project managers
            capture monthly experience, attach evidence, map competencies, and build structured
            professional records aligned to ECSA and SACPCMP pathways.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/login"
              className="inline-flex h-tap items-center justify-center rounded-md bg-accent-blue px-6 text-sm font-medium text-white transition-opacity hover:opacity-90"
            >
              Start my portfolio
            </Link>
            <button
              type="button"
              onClick={undefined}
              aria-label="Scroll to pathway explorer"
              className="inline-flex h-tap items-center justify-center rounded-md border border-border bg-card px-6 text-sm font-medium text-text-primary transition-colors hover:bg-surface"
              /* JS scroll handled via href anchor below for server component compatibility */
            >
              <a href="#pathways" className="flex items-center gap-1.5">
                Explore pathways
              </a>
            </button>
          </div>

          <p className="mt-6 text-sm text-text-secondary">
            You are gaining experience every month.{" "}
            <span className="text-text-primary">NPC ProFile helps you prove it.</span>
          </p>
        </section>

        {/* ── Feature cards ── */}
        <section className="mt-20 grid gap-4 sm:grid-cols-3">
          <FeatureCard
            kicker="Monthly capture"
            title="Guided Monthly Entries"
            body="Capture activities, responsibilities, decisions, challenges, and lessons while the experience is still fresh."
            color="accent-blue"
          />
          <FeatureCard
            kicker="Competency mapping"
            title="Outcome & Competency Mapping"
            body="Link monthly experience to ECSA and SACPCMP pathway requirements so your portfolio grows with structure."
            color="accent-green"
          />
          <FeatureCard
            kicker="Evidence portfolio"
            title="Evidence Portfolio"
            body="Attach photos, reports, RFIs, inspections, programmes, certificates, and project documents in one organised professional file."
            color="accent-amber"
          />
        </section>

        {/* ── Build your first month ── */}
        <section className="mt-20 rounded-xl border border-border bg-card p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-text-secondary">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent-amber" />
            Getting started
          </div>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">
            Build your first month in 10 minutes
          </h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2 sm:gap-x-10">
            {[
              "Sign in securely.",
              "Create your private workspace and first project.",
              "Capture monthly activities, responsibilities, decisions, and challenges.",
              "Upload supporting evidence such as PDFs, photos, certificates, reports, and links.",
              "Map your experience to ECSA or SACPCMP competency areas.",
              "PDF/DOCX exports are being rolled out as part of the reporting module — continue building your professional portfolio in the meantime.",
            ].map((step, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-text-secondary">
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border bg-background font-mono text-xs">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* ── Explore pathways (tabbed) ── */}
        <div id="pathways">
          <PathwayTabs />
        </div>

        {/* ── Who it is for ── */}
        <section className="mt-24">
          <div className="mb-8 text-center">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-text-secondary">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent-green" />
              Who it is for
            </div>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Built for the built environment
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AudienceCard
              title="Candidate Engineers"
              body="For candidates building ECSA-aligned engineering experience records."
              color="accent-blue"
            />
            <AudienceCard
              title="Candidate Construction Managers"
              body="For candidates developing SACPCMP PrCM evidence around construction delivery and site management."
              color="accent-green"
            />
            <AudienceCard
              title="Candidate Construction Project Managers"
              body="For candidates building SACPCMP PrCPM evidence around project lifecycle management."
              color="accent-amber"
            />
            <AudienceCard
              title="Mentors and Supervisors"
              body="For professionals who review, guide, and support candidate development."
              color="accent-blue"
            />
            <AudienceCard
              title="Companies"
              body="For organisations that want better visibility over graduate development and candidate readiness."
              color="accent-green"
            />
          </div>
        </section>

        {/* ── Final CTA ── */}
        <section className="mt-24 rounded-2xl border border-border bg-gradient-to-br from-accent-blue/10 via-card to-accent-green/10 p-10 text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Do not wait until application stage to organise your experience.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-text-secondary">
            Start building your professional file month by month, while the details are still fresh.
          </p>
          <Link
            href="/login"
            className="mt-8 inline-flex h-tap items-center justify-center rounded-md bg-accent-blue px-8 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            Start Building My Portfolio
          </Link>
          <p className="mt-4 text-xs text-text-secondary">
            You are not behind. You just need a system.
          </p>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="mx-auto max-w-6xl border-t border-border px-6 py-6 text-xs text-text-secondary">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span>
            NPC ProFile · Ndwamise Project Controls · Built in South Africa · POPIA-aware
          </span>
          <span className="text-[10px] text-text-secondary/60">
            NPC ProFile supports professional registration preparation. It is not affiliated with,
            endorsed by, or a substitute for ECSA or SACPCMP processes.
          </span>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  kicker,
  title,
  body,
  color,
}: {
  kicker: string;
  title: string;
  body: string;
  color: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-border/80 hover:bg-surface">
      <div className={`font-mono text-[10px] font-bold uppercase tracking-widest text-${color}`}>
        {kicker}
      </div>
      <h3 className="mt-2 text-base font-semibold text-text-primary">{title}</h3>
      <p className="mt-2 text-sm text-text-secondary">{body}</p>
    </div>
  );
}

function AudienceCard({
  title,
  body,
  color,
}: {
  title: string;
  body: string;
  color: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className={`mb-2 h-1 w-8 rounded-full bg-${color}`} />
      <h3 className="font-semibold text-text-primary">{title}</h3>
      <p className="mt-2 text-sm text-text-secondary">{body}</p>
    </div>
  );
}
