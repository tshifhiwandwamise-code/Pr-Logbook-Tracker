"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth";
import { getActiveWorkspace } from "@/lib/workspace";

// ─── Types ────────────────────────────────────────────────────────────────────

export type LogFormState = { error: string | null };

// ─── Helpers ──────────────────────────────────────────────────────────────────

function trimOrNull(v: FormDataEntryValue | null): string | null {
  if (!v) return null;
  const s = v.toString().trim();
  return s.length === 0 ? null : s;
}

/** Find or create a registration_track for the given track_type + category. */
async function ensureRegistrationTrack(
  supabase: ReturnType<typeof createClient>,
  workspace_id: string,
  user_id: string,
  track_type: "ECSA" | "SACPCMP",
  target_category: string,
): Promise<string> {
  const { data: existing } = await supabase
    .from("registration_tracks")
    .select("id")
    .eq("workspace_id", workspace_id)
    .eq("user_id", user_id)
    .eq("track_type", track_type)
    .eq("target_category", target_category)
    .maybeSingle();
  if (existing) return existing.id;

  const { data: created, error } = await supabase
    .from("registration_tracks")
    .insert({ workspace_id, user_id, track_type, target_category, status: "active" })
    .select("id")
    .single();
  if (error) throw new Error(`Failed to create registration track: ${error.message}`);
  return created.id;
}

/**
 * Checks whether a reporting month overlaps a project's active period.
 *
 * A month is valid when ANY part of it overlaps the project duration:
 *   reportStart <= projectEnd  AND  reportEnd >= projectStart
 *
 * Projects with no end_date are treated as open-ended (ongoing).
 */
function validateReportingPeriod(
  month: number,
  year: number,
  project: { start_date: string | null; end_date: string | null; project_name: string },
): string | null {
  if (!project.start_date) return null; // no dates on project → any period is acceptable

  const reportStart = new Date(year, month - 1, 1);          // 1st of reporting month
  const reportEnd = new Date(year, month, 0);                 // last day of reporting month
  const projectStart = new Date(project.start_date);
  const projectEnd = project.end_date
    ? new Date(project.end_date)
    : new Date("9999-12-31");

  const valid = reportStart <= projectEnd && reportEnd >= projectStart;
  if (valid) return null;

  const monthLabel = reportStart.toLocaleString("en-ZA", { month: "long" });
  const startLabel = projectStart.toLocaleString("en-ZA", { month: "long", year: "numeric" });
  const endLabel = project.end_date
    ? new Date(project.end_date).toLocaleString("en-ZA", { month: "long", year: "numeric" })
    : "ongoing";

  return (
    `${monthLabel} ${year} falls outside the ${project.project_name} period ` +
    `(${startLabel} – ${endLabel}). ` +
    `Please select a different reporting month or update the project dates.`
  );
}

// ─── Create monthly log ───────────────────────────────────────────────────────

export async function createMonthlyLogAction(
  _prevState: LogFormState,
  formData: FormData,
): Promise<LogFormState> {
  const user = await requireUser();
  const ws = await getActiveWorkspace();
  if (!ws) redirect("/onboarding");

  // ── Parse form fields ──
  const track = (trimOrNull(formData.get("track")) ?? "ECSA") as "ECSA" | "SACPCMP";
  const target_category = trimOrNull(formData.get("target_category")) ?? (track === "ECSA" ? "PrEng" : "PrCM");
  const project_id = trimOrNull(formData.get("project_id"));
  const monthRaw = trimOrNull(formData.get("month"));
  const yearRaw = trimOrNull(formData.get("year"));

  if (!project_id || !monthRaw || !yearRaw) {
    return { error: "Project, month, and year are required." };
  }

  const month = Number(monthRaw);
  const year = Number(yearRaw);

  if (!Number.isInteger(month) || month < 1 || month > 12) {
    return { error: "Month must be between 1 and 12." };
  }
  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    return { error: "Year must be between 2000 and 2100." };
  }

  const supabase = createClient();

  // ── Fetch project to validate reporting period ──
  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id, project_name, start_date, end_date")
    .eq("id", project_id)
    .eq("workspace_id", ws.id)
    .maybeSingle();

  if (projectError || !project) {
    return { error: "Project not found or you do not have access to it." };
  }

  const periodError = validateReportingPeriod(month, year, project);
  if (periodError) return { error: periodError };

  // ── Advisory: warn if a log already exists for this project+month (any track) ──
  // (duplicate across tracks is advisory, not a hard block)
  // We still hard-block exact duplicate via DB unique constraint.

  // ── Ensure registration track exists ──
  let registration_track_id: string;
  try {
    registration_track_id = await ensureRegistrationTrack(
      supabase,
      ws.id,
      user.id,
      track,
      target_category,
    );
  } catch (e: any) {
    return { error: e.message };
  }

  // ── Insert log ──
  const { data: created, error: insertError } = await supabase
    .from("monthly_logs")
    .insert({
      workspace_id: ws.id,
      user_id: user.id,
      registration_track_id,
      project_id,
      month,
      year,
      status: "draft",
      executive_summary: trimOrNull(formData.get("executive_summary")),
      key_activities: trimOrNull(formData.get("key_activities")),
      key_responsibilities: trimOrNull(formData.get("key_responsibilities")),
    })
    .select("id")
    .single();

  if (insertError) {
    // Catch duplicate log (unique constraint violation)
    if (insertError.code === "23505") {
      return {
        error:
          "A log for this project, month, and registration track already exists. " +
          "Open it from the Monthly Logs page to continue editing.",
      };
    }
    return { error: insertError.message };
  }

  revalidatePath("/logs");
  revalidatePath("/dashboard");
  redirect(`/logs/${created.id}`);
}

// ─── Update monthly log ───────────────────────────────────────────────────────

export async function updateMonthlyLogAction(formData: FormData) {
  const ws = await getActiveWorkspace();
  if (!ws) redirect("/onboarding");

  const id = trimOrNull(formData.get("id"));
  if (!id) throw new Error("Missing log id");

  const responsibility_level = trimOrNull(formData.get("responsibility_level"));

  const supabase = createClient();
  const { error } = await supabase
    .from("monthly_logs")
    .update({
      executive_summary: trimOrNull(formData.get("executive_summary")),
      key_activities: trimOrNull(formData.get("key_activities")),
      key_responsibilities: trimOrNull(formData.get("key_responsibilities")),
      problems_encountered: trimOrNull(formData.get("problems_encountered")),
      decisions_made: trimOrNull(formData.get("decisions_made")),
      outcomes_achieved: trimOrNull(formData.get("outcomes_achieved")),
      lessons_learned: trimOrNull(formData.get("lessons_learned")),
      next_month_actions: trimOrNull(formData.get("next_month_actions")),
      responsibility_level:
        responsibility_level && responsibility_level.length === 1
          ? responsibility_level
          : null,
    })
    .eq("id", id)
    .eq("workspace_id", ws.id);
  if (error) throw new Error(error.message);

  revalidatePath(`/logs/${id}`);
}

// ─── Finalize monthly log ─────────────────────────────────────────────────────

export async function finalizeMonthlyLogAction(formData: FormData) {
  const ws = await getActiveWorkspace();
  if (!ws) redirect("/onboarding");
  const id = trimOrNull(formData.get("id"));
  if (!id) throw new Error("Missing log id");

  const supabase = createClient();
  const { error } = await supabase
    .from("monthly_logs")
    .update({ status: "final" })
    .eq("id", id)
    .eq("workspace_id", ws.id);
  if (error) throw new Error(error.message);

  revalidatePath(`/logs/${id}`);
  revalidatePath("/logs");
  revalidatePath("/dashboard");
}
