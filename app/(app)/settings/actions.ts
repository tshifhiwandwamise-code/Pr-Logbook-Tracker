"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth";
import { getActiveWorkspace } from "@/lib/workspace";

// Helper: trim a FormData value to string or null
function trimOrNull(v: FormDataEntryValue | null): string | null {
  if (!v) return null;
  const s = v.toString().trim();
  return s.length === 0 ? null : s;
}

/**
 * Upsert the user_profiles row for the current user + workspace.
 * The table has a unique constraint on (workspace_id, user_id, target_registration_category).
 * We use null for target_registration_category so each user has one profile per workspace.
 */
export async function saveProfileAction(formData: FormData) {
  const user = await requireUser();
  const ws = await getActiveWorkspace();
  if (!ws) throw new Error("No active workspace");

  const supabase = createClient();

  // Upsert: create the row if missing, update it if it exists
  const { error } = await supabase
    .from("user_profiles")
    .upsert(
      {
        user_id: user.id,
        workspace_id: ws.id,
        candidate_name: trimOrNull(formData.get("candidate_name")),
        // "current_role" is a Postgres reserved keyword — quoted in the DB column
        current_role: trimOrNull(formData.get("current_role")),
        employer: trimOrNull(formData.get("employer")),
        // target_registration_category is left null — one profile row per workspace
        target_registration_category: null,
      },
      // Match on the composite unique key; null category = general workspace profile
      { onConflict: "workspace_id,user_id,target_registration_category" },
    );

  if (error) throw new Error(error.message);

  revalidatePath("/settings");
  revalidatePath("/dashboard");
}
