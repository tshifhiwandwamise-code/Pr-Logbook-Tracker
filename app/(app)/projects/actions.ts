"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getActiveWorkspace } from "@/lib/workspace";

function trimOrNull(v: FormDataEntryValue | null): string | null {
  if (!v) return null;
  const s = v.toString().trim();
  return s.length === 0 ? null : s;
}

export type ProjectFormState = { error: string | null };

export async function createProjectAction(
  _prevState: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const ws = await getActiveWorkspace();
  if (!ws) redirect("/onboarding");

  const project_name = trimOrNull(formData.get("project_name"));
  if (!project_name) return { error: "Project name is required." };

  const start_date = trimOrNull(formData.get("start_date"));
  const end_date = trimOrNull(formData.get("end_date"));

  // Server-side date order validation (mirrors the DB constraint projects_date_order)
  if (start_date && end_date && new Date(end_date) < new Date(start_date)) {
    return { error: "End date cannot be before the start date." };
  }

  const value = trimOrNull(formData.get("project_value_zar"));
  const supabase = createClient();

  const { error } = await supabase.from("projects").insert({
    workspace_id: ws.id,
    project_name,
    client: trimOrNull(formData.get("client")),
    employer: trimOrNull(formData.get("employer")),
    location: trimOrNull(formData.get("location")),
    contract_type: trimOrNull(formData.get("contract_type")),
    start_date,
    end_date,
    user_role: trimOrNull(formData.get("user_role")),
    description: trimOrNull(formData.get("description")),
    project_value_zar: value ? Number(value) : null,
  });

  if (error) return { error: error.message };

  revalidatePath("/projects");
  revalidatePath("/dashboard");
  redirect("/projects");
}
