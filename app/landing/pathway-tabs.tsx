"use client";

import { useState } from "react";

type TabId = "overview" | "ecsa" | "prcm" | "prcpm" | "mentor";

const TABS: { id: TabId; label: string; soon?: boolean }[] = [
  { id: "overview", label: "Overview" },
  { id: "ecsa", label: "ECSA PrEng" },
  { id: "prcm", label: "SACPCMP PrCM" },
  { id: "prcpm", label: "SACPCMP PrCPM" },
  { id: "mentor", label: "MentorLink", soon: true },
];

export function PathwayTabs() {
  const [active, setActive] = useState<TabId>("overview");

  return (
    <section className="mt-24">
      <div className="mb-8 text-center">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-text-secondary">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent-blue" />
          Registration pathways
        </div>
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Explore your pathway
        </h2>
      </div>

      {/* Tab bar */}
      <div className="scrollbar-none -mx-6 flex gap-1 overflow-x-auto px-6 sm:mx-0 sm:justify-center sm:px-0">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActive(tab.id)}
            className={`flex shrink-0 items-center gap-1.5 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              active === tab.id
                ? "bg-accent-blue text-white"
                : "border border-border bg-card text-text-secondary hover:text-text-primary"
            }`}
          >
            {tab.label}
            {tab.soon && (
              <span className="rounded-full bg-accent-amber/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-amber">
                Soon
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab panels */}
      <div className="mt-6">
        {active === "overview" && <OverviewTab />}
        {active === "ecsa" && <EcsaTab />}
        {active === "prcm" && <PrcmTab />}
        {active === "prcpm" && <PrcpmTab />}
        {active === "mentor" && <MentorTab />}
      </div>
    </section>
  );
}

/* ─── Overview ─── */
function OverviewTab() {
  return (
    <div className="rounded-xl border border-border bg-card p-8">
      <h3 className="text-2xl font-semibold tracking-tight">
        One platform for your professional registration journey
      </h3>
      <p className="mt-3 max-w-2xl text-text-secondary">
        NPC ProFile helps candidates in the built environment capture monthly experience, organise
        evidence, map competencies, and build structured records for ECSA and SACPCMP registration
        pathways.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <OverviewCard
          number="01"
          title="Capture monthly experience"
          body="Record what you did, what you were responsible for, what problems you solved, and what you learned."
          color="accent-blue"
        />
        <OverviewCard
          number="02"
          title="Attach evidence"
          body="Upload reports, drawings, RFIs, inspection records, programmes, photos, minutes, certificates, and project documents."
          color="accent-green"
        />
        <OverviewCard
          number="03"
          title="Track your pathway"
          body="See whether your experience is building toward ECSA PrEng, SACPCMP PrCM, or SACPCMP PrCPM requirements."
          color="accent-amber"
        />
        <OverviewCard
          number="04"
          title="Prepare for review"
          body="Generate structured monthly records that can be reviewed by supervisors, mentors, or future assessors."
          color="accent-blue"
        />
      </div>
    </div>
  );
}

function OverviewCard({
  number,
  title,
  body,
  color,
}: {
  number: string;
  title: string;
  body: string;
  color: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-background p-5">
      <div className={`font-mono text-xs font-bold text-${color}`}>{number}</div>
      <h4 className="mt-2 font-semibold text-text-primary">{title}</h4>
      <p className="mt-1.5 text-sm text-text-secondary">{body}</p>
    </div>
  );
}

/* ─── ECSA PrEng ─── */
function EcsaTab() {
  return (
    <PathwayPanel
      title="ECSA PrEng Pathway"
      subtitle="For Candidate Engineers building evidence toward professional engineering registration."
      accentColor="accent-blue"
      focusLabel="Competency themes"
      focusItems={[
        "Engineering problem investigation",
        "Technical analysis and judgement",
        "Design, development, or constructability input",
        "Risk, safety, environmental, and social impact awareness",
        "Communication and reporting",
        "Responsibility and accountability",
        "Professional conduct and ethics",
      ]}
      evidenceLabel="Examples of strong evidence"
      evidenceItems={[
        "RFIs raised or resolved",
        "Design coordination records",
        "Technical reports",
        "Drawing review comments",
        "Method statements with engineering input",
        "Inspection records",
        "Quality control documentation",
        "Programme or sequencing decisions with engineering reasoning",
        "Photos showing technical issues and solutions",
        "Meeting minutes showing technical contribution",
      ]}
      journey={[
        {
          stage: "Foundation",
          text: "Learn drawings, specifications, inspections, site processes, and reporting.",
        },
        {
          stage: "Development",
          text: "Take responsibility for work packages, technical coordination, RFIs, QA/QC, and problem-solving.",
        },
        {
          stage: "Competence",
          text: "Demonstrate judgement, risk awareness, communication, engineering decision-making, and accountability.",
        },
        {
          stage: "Submission",
          text: "Review gaps, organise evidence, prepare reports, and obtain mentor/supervisor feedback.",
        },
      ]}
    />
  );
}

/* ─── SACPCMP PrCM ─── */
function PrcmTab() {
  return (
    <PathwayPanel
      title="SACPCMP PrCM Pathway"
      subtitle="For candidates building a professional construction management portfolio."
      accentColor="accent-green"
      focusLabel="What PrCM focuses on"
      focusItems={[
        "Site establishment and site management",
        "Construction planning and sequencing",
        "Subcontractor coordination",
        "Labour, plant, and material coordination",
        "Quality management and inspections",
        "Health and safety coordination",
        "Progress monitoring",
        "Procurement involvement",
        "Client, consultant, and subcontractor communication",
        "Handover and close-out",
      ]}
      evidenceLabel="Examples of strong evidence"
      evidenceItems={[
        "Site diaries",
        "Daily or weekly progress reports",
        "Inspection requests",
        "Quality checklists",
        "Method statements",
        "Risk assessments",
        "Toolbox talks",
        "Subcontractor meeting minutes",
        "Lookahead programmes",
        "Snag lists",
        "Handover packs",
        "Progress photos",
      ]}
      journey={[
        {
          stage: "Foundation",
          text: "Learn site documentation, quality, safety, drawings, and daily coordination.",
        },
        {
          stage: "Development",
          text: "Manage subcontractors, work fronts, materials, inspections, and short-term programmes.",
        },
        {
          stage: "Competence",
          text: "Demonstrate leadership, planning, risk control, quality control, progress management, and contract awareness.",
        },
        {
          stage: "Submission",
          text: "Compile project profiles, successes, challenges, lessons learned, and supporting evidence.",
        },
      ]}
    />
  );
}

/* ─── SACPCMP PrCPM ─── */
function PrcpmTab() {
  return (
    <PathwayPanel
      title="SACPCMP PrCPM Pathway"
      subtitle="For candidates building evidence around full construction project management responsibilities."
      accentColor="accent-amber"
      focusLabel="What PrCPM focuses on"
      focusItems={[
        "Project initiation and planning",
        "Scope definition and scope control",
        "Master programme involvement",
        "Procurement planning",
        "Risk management",
        "Cost and progress reporting",
        "Contract administration",
        "Stakeholder communication",
        "Change and variation tracking",
        "Claims and delay records",
        "Close-out and lessons learned",
      ]}
      evidenceLabel="Examples of strong evidence"
      evidenceItems={[
        "Project execution plans",
        "Master programmes",
        "Procurement schedules",
        "Risk registers",
        "Cost reports",
        "Monthly progress reports",
        "Client meeting minutes",
        "Variation registers",
        "Delay registers",
        "Contractual correspondence",
        "Close-out reports",
      ]}
      journey={[
        {
          stage: "Foundation",
          text: "Learn reporting, meetings, programme updates, document control, and project administration.",
        },
        {
          stage: "Development",
          text: "Support package coordination, procurement, stakeholder communication, and progress tracking.",
        },
        {
          stage: "Competence",
          text: "Take responsibility for time, cost, scope, risk, contracts, and project delivery strategy.",
        },
        {
          stage: "Submission",
          text: "Compile project profiles, project reports, successes, challenges, and mentor-reviewed evidence.",
        },
      ]}
    />
  );
}

/* ─── Shared pathway panel ─── */
type JourneyStage = { stage: string; text: string };

function PathwayPanel({
  title,
  subtitle,
  accentColor,
  focusLabel,
  focusItems,
  evidenceLabel,
  evidenceItems,
  journey,
}: {
  title: string;
  subtitle: string;
  accentColor: string;
  focusLabel: string;
  focusItems: string[];
  evidenceLabel: string;
  evidenceItems: string[];
  journey: JourneyStage[];
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-8">
      <h3 className="text-2xl font-semibold tracking-tight">{title}</h3>
      <p className="mt-2 text-text-secondary">{subtitle}</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Focus areas */}
        <div>
          <SectionLabel color={accentColor}>{focusLabel}</SectionLabel>
          <ul className="mt-3 space-y-2">
            {focusItems.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-text-secondary">
                <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-${accentColor}`} />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Evidence examples */}
        <div>
          <SectionLabel color={accentColor}>{evidenceLabel}</SectionLabel>
          <ul className="mt-3 space-y-2">
            {evidenceItems.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-text-secondary">
                <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-${accentColor}`} />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Preferred journey */}
      <div className="mt-8">
        <SectionLabel color={accentColor}>Preferred journey</SectionLabel>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {journey.map(({ stage, text }, i) => (
            <div key={stage} className="rounded-lg border border-border bg-background p-4">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex h-5 w-5 items-center justify-center rounded-full bg-${accentColor}/20 font-mono text-[10px] font-bold text-${accentColor}`}
                >
                  {i + 1}
                </span>
                <span className={`text-xs font-semibold text-${accentColor}`}>{stage}</span>
              </div>
              <p className="mt-2 text-xs text-text-secondary">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SectionLabel({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <div className={`text-xs font-semibold uppercase tracking-widest text-${color}`}>
      {children}
    </div>
  );
}

/* ─── MentorLink Coming Soon ─── */
function MentorTab() {
  const steps = [
    "Candidate selects their pathway: ECSA PrEng, SACPCMP PrCM, SACPCMP PrCPM, or another future pathway.",
    "Candidate completes an experience and goals profile.",
    "MentorLink recommends suitable mentors based on discipline, sector, experience gaps, location, availability, and mentorship style.",
    "Candidate books a review session.",
    "Mentor reviews monthly records, evidence, and development gaps.",
    "Both parties build a structured mentorship record.",
  ];

  const candidateBenefits = [
    "Guidance from experienced professionals",
    "Better understanding of registration expectations",
    "Feedback on monthly records and evidence",
    "Identification of weak areas",
    "Career direction and confidence",
    "A structured professional development journey",
  ];

  const mentorBenefits = [
    "Structured way to support the next generation",
    "Organised candidate records to review",
    "Clear mentorship history and feedback records",
    "May support CPD evidence where recognised by the relevant council, programme, or voluntary association",
    "Opportunity to contribute to the built environment profession",
  ];

  return (
    <div className="rounded-xl border border-border bg-card p-8">
      <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-accent-amber/30 bg-accent-amber/10 px-3 py-1 text-xs font-semibold text-accent-amber">
        Coming soon
      </div>
      <h3 className="mt-3 text-2xl font-semibold tracking-tight">MentorLink is coming soon</h3>
      <p className="mt-2 text-text-secondary">
        A future mentor-matching platform for built environment candidates and registered
        professionals.
      </p>
      <p className="mt-4 max-w-2xl text-sm text-text-secondary">
        MentorLink is being designed as a future NPC ProFile module that will connect candidates
        pursuing professional registration with experienced professionals who understand engineering,
        construction management, project controls, and built-environment career development.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* How matching may work */}
        <div className="lg:col-span-1">
          <div className="text-xs font-semibold uppercase tracking-widest text-accent-amber">
            How matching may work
          </div>
          <ol className="mt-4 space-y-3">
            {steps.map((step, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-text-secondary">
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-border bg-background font-mono text-[10px]">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>

        {/* Benefits columns */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-lg border border-border bg-background p-5">
            <div className="text-xs font-semibold uppercase tracking-widest text-accent-blue">
              Benefits for candidates
            </div>
            <ul className="mt-3 space-y-2">
              {candidateBenefits.map((b) => (
                <li key={b} className="flex items-start gap-2 text-sm text-text-secondary">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-blue" />
                  {b}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-border bg-background p-5">
            <div className="text-xs font-semibold uppercase tracking-widest text-accent-green">
              Benefits for mentors
            </div>
            <ul className="mt-3 space-y-2">
              {mentorBenefits.map((b) => (
                <li key={b} className="flex items-start gap-2 text-sm text-text-secondary">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-green" />
                  {b}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-text-secondary">
              CPD recognition is subject to the relevant professional body, council, voluntary
              association, or programme requirements.
            </p>
          </div>
        </div>
      </div>

      <p className="mt-8 rounded-lg border border-border bg-background p-4 text-sm text-text-secondary">
        MentorLink is being designed to make mentorship easier to structure, easier to evidence, and
        more valuable for both candidates and mentors.
      </p>
    </div>
  );
}
