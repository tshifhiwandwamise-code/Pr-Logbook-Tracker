"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getActiveWorkspace } from "@/lib/workspace";

export async function mapCompetencyAction(formData: FormData) {
  const supabase = createClient();
  const ws = await getActiveWorkspace();
  if (!ws) throw new Error("No active workspace");

  const logId = formData.get("monthly_log_id")?.toString();
  const competencyId = formData.get("competency_id")?.toString();
  const selfRating = formData.get("self_rating")?.toString() || null;
  const userStatement = formData.get("user_statement")?.toString() || null;
  const evidenceFileId = formData.get("evidence_file_id")?.toString() || null;
  
  if (!logId || !competencyId) throw new Error("Missing required fields");

  // Check if mapping already exists
  const { data: existing } = await supabase
    .from("competency_mappings")
    .select("id")
    .eq("workspace_id", ws.id)
    .eq("monthly_log_id", logId)
    .eq("competency_id", competencyId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("competency_mappings")
      .update({
        self_rating: selfRating,
        user_statement: userStatement,
        evidence_file_id: evidenceFileId || null
      })
      .eq("id", existing.id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase
      .from("competency_mappings")
      .insert({
        workspace_id: ws.id,
        monthly_log_id: logId,
        competency_id: competencyId,
        self_rating: selfRating,
        user_statement: userStatement,
        evidence_file_id: evidenceFileId || null
      });
    if (error) throw new Error(error.message);
  }

  revalidatePath(`/competencies`);
  revalidatePath(`/logs/${logId}`);
}

export async function removeCompetencyMappingAction(mappingId: string) {
  const supabase = createClient();
  const ws = await getActiveWorkspace();
  if (!ws) throw new Error("No active workspace");

  const { error } = await supabase
    .from("competency_mappings")
    .delete()
    .eq("id", mappingId)
    .eq("workspace_id", ws.id);

  if (error) throw new Error(error.message);
  
  revalidatePath(`/competencies`);
}
