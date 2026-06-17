"use client";

import { useFormState, useFormStatus } from "react-dom";
import { createMonthlyLogAction, type LogFormState } from "../actions";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useState, useEffect, useMemo } from "react";
import Link from "next/link";

// ─── Types ────────────────────────────────────────────────────────────────────

type Project = {
  id: string;
  project_name: string;
  start_date: string | null;
  end_date: string | null;
};

type Props = {
  projects: Project[];
  defaultTrack: string;
  defaultProjectId?: string;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function monthName(m: number): string {
  return new Date(2000, m - 1, 1).toLocaleString("en-ZA", { month: "long" });
}

function formatMonthYear(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleString("en-ZA", { month: "long", year: "numeric" });
}

function yearOf(dateStr: string): number {
  return new Date(dateStr).getFullYear();
}

/**
 * Returns null when valid, or an error message when the reporting month
 * falls outside the project's active period.
 *
 * Valid when: reportStart ≤ projectEnd AND reportEnd ≥ projectStart
 */
function checkPeriodOverlap(
  project: Project,
  month: number,
  year: number,
): { valid: boolean; message: string } {
  if (!project.start_date) {
    return { valid: true, message: "" };
  }

  const reportStart = new Date(year, month - 1, 1);
  const reportEnd = new Date(year, month, 0); // last day of month
  const projectStart = new Date(project.start_date);
  const projectEnd = project.end_date
    ? new Date(project.end_date)
    : new Date("9999-12-31");

  const valid = reportStart <= projectEnd && reportEnd >= projectStart;

  if (valid) {
    return {
      valid: true,
      message: `${monthName(month)} ${year} falls within this project period.`,
    };
  }

  const endLabel = project.end_date
    ? formatMonthYear(project.end_date)
    : "ongoing";

  return {
    valid: false,
    message: `${monthName(month)} ${year} falls outside the ${project.project_name} period of ${formatMonthYear(project.start_date)} – ${endLabel}.`,
  };
}

// ─── Submit button ────────────────────────────────────────────────────────────

function SubmitButton({ disabled }: { disabled?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending || disabled}>
      {pending ? "Creating…" : "Create draft"}
    </Button>
  );
}

// ─── Track options ────────────────────────────────────────────────────────────

const TRACK_OPTIONS = [
  { value: "ECSA",    category: "PrEng",  label: "ECSA — PrEng" },
  { value: "SACPCMP", category: "PrCM",   label: "SACPCMP — PrCM" },
  { value: "SACPCMP", category: "PrCPM",  label: "SACPCMP — PrCPM" },
] as const;

// ─── Form component ───────────────────────────────────────────────────────────

export function NewLogForm({ projects, defaultTrack, defaultProjectId }: Props) {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  const initialState: LogFormState = { error: null };
  const [state, formAction] = useFormState(createMonthlyLogAction, initialState);

  // ── Local state ──
  const [selectedProjectId, setSelectedProjectId] = useState(
    defaultProjectId ?? (projects[0]?.id ?? ""),
  );
  const [selectedTrackKey, setSelectedTrackKey] = useState(
    defaultTrack === "SACPCMP" ? "SACPCMP|PrCM" : "ECSA|PrEng",
  );
  const [month, setMonth] = useState(currentMonth);
  const [year, setYear] = useState(currentYear);

  // ── Derived ──
  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) ?? null,
    [projects, selectedProjectId],
  );

  const yearMin = selectedProject?.start_date
    ? yearOf(selectedProject.start_date)
    : 2000;

  const yearMax = selectedProject?.end_date
    ? yearOf(selectedProject.end_date)
    : currentYear;

  // Clamp year when project selection changes
  useEffect(() => {
    if (year < yearMin) setYear(yearMin);
    if (year > yearMax) setYear(yearMax);
  }, [yearMin, yearMax]); // eslint-disable-line react-hooks/exhaustive-deps

  const periodCheck = useMemo(() => {
    if (!selectedProject) return null;
    return checkPeriodOverlap(selectedProject, month, year);
  }, [selectedProject, month, year]);

  const [trackValue, targetCategory] = selectedTrackKey.split("|");

  // ── Project period label ──
  const projectPeriodLabel = useMemo(() => {
    if (!selectedProject) return null;
    if (!selectedProject.start_date) return null;
    const start = formatMonthYear(selectedProject.start_date);
    const end = selectedProject.end_date
      ? formatMonthYear(selectedProject.end_date)
      : "ongoing";
    return `${start} – ${end}`;
  }, [selectedProject]);

  return (
    <form action={formAction} className="space-y-6">
      {/* Hidden fields for track + category */}
      <input type="hidden" name="track" value={trackValue} />
      <input type="hidden" name="target_category" value={targetCategory} />

      {/* ── Section 1: Context ── */}
      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-text-secondary">
          Step 1 — Context
        </h2>
        <div className="space-y-4">
          {/* Track */}
          <div>
            <Label htmlFor="track_display">Registration track *</Label>
            <Select
              id="track_display"
              value={selectedTrackKey}
              onChange={(e) => setSelectedTrackKey(e.target.value)}
            >
              {TRACK_OPTIONS.map((t) => (
                <option key={`${t.value}|${t.category}`} value={`${t.value}|${t.category}`}>
                  {t.label}
                </option>
              ))}
            </Select>
          </div>

          {/* Project */}
          <div>
            <Label htmlFor="project_id">Project *</Label>
            <Select
              id="project_id"
              name="project_id"
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              required
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.project_name}
                </option>
              ))}
            </Select>
            {/* Project period badge */}
            {projectPeriodLabel && (
              <p className="mt-1.5 text-xs text-text-secondary">
                <span className="font-medium text-text-primary">Project period:</span>{" "}
                {projectPeriodLabel}
              </p>
            )}
            {selectedProject && !selectedProject.start_date && (
              <p className="mt-1.5 text-xs text-accent-amber">
                This project has no start date set. Period validation is disabled.{" "}
                <Link href="/projects" className="underline hover:text-text-primary">
                  Edit project →
                </Link>
              </p>
            )}
          </div>

          {/* Month + Year */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="month">Reporting month *</Label>
              <Select
                id="month"
                name="month"
                value={String(month)}
                onChange={(e) => setMonth(Number(e.target.value))}
                required
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>
                    {monthName(m)}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="year">Year *</Label>
              <Input
                id="year"
                name="year"
                type="number"
                min={yearMin}
                max={yearMax}
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                required
              />
              {selectedProject?.start_date && (
                <p className="mt-1 text-[11px] text-text-secondary">
                  {yearMin} – {yearMax}
                </p>
              )}
            </div>
          </div>

          {/* Period validation feedback */}
          {periodCheck && (
            <div
              className={`flex items-start gap-2 rounded-md border px-4 py-3 text-sm ${
                periodCheck.valid
                  ? "border-accent-green/30 bg-accent-green/10 text-accent-green"
                  : "border-accent-red/30 bg-accent-red/10 text-accent-red"
              }`}
              role={periodCheck.valid ? "status" : "alert"}
            >
              <span className="mt-0.5 text-base leading-none">
                {periodCheck.valid ? "✓" : "✕"}
              </span>
              <span>{periodCheck.message}</span>
              {!periodCheck.valid && selectedProject && (
                <span className="ml-auto shrink-0">
                  <Link
                    href="/projects"
                    className="text-xs underline opacity-75 hover:opacity-100"
                  >
                    Edit project dates →
                  </Link>
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Section 2: Experience narrative ── */}
      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-text-secondary">
          Step 2 — Experience narrative
        </h2>
        <p className="mb-4 text-xs text-text-secondary">
          Use first-person professional verbs.{" "}
          <em>I analysed… I supervised… I decided… I recommended…</em>
        </p>
        <div className="space-y-4">
          <div>
            <Label htmlFor="executive_summary">
              Executive summary{" "}
              <span className="text-text-secondary">(150–250 words)</span>
            </Label>
            <Textarea
              id="executive_summary"
              name="executive_summary"
              rows={5}
              maxLength={3000}
              placeholder="Summarise what you personally did this month — key activities, responsibilities, and results."
            />
          </div>
          <div>
            <Label htmlFor="key_activities">Key activities</Label>
            <Textarea
              id="key_activities"
              name="key_activities"
              rows={4}
              placeholder="List the main tasks and activities you performed."
            />
          </div>
          <div>
            <Label htmlFor="key_responsibilities">Key responsibilities</Label>
            <Textarea
              id="key_responsibilities"
              name="key_responsibilities"
              rows={4}
              placeholder="Describe what you were accountable for."
            />
          </div>
        </div>
      </div>

      {/* ── Server error ── */}
      {state?.error && (
        <div
          role="alert"
          className="rounded-md border border-accent-red/30 bg-accent-red/10 px-4 py-3 text-sm text-accent-red"
        >
          {state.error}
        </div>
      )}

      {/* ── Actions ── */}
      <div className="flex flex-wrap gap-3 border-t border-border pt-4">
        <SubmitButton disabled={periodCheck?.valid === false} />
        <Link href="/logs">
          <Button type="button" variant="secondary">
            Cancel
          </Button>
        </Link>
      </div>

      {periodCheck?.valid === false && (
        <p className="text-xs text-text-secondary">
          Resolve the period conflict above before saving.
        </p>
      )}
    </form>
  );
}
