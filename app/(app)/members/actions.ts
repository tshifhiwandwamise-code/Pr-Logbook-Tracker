"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getActiveWorkspace } from "@/lib/workspace";
import crypto from "crypto";

export async function createInviteLinkAction(formData: FormData) {
  const role = (formData.get("role") ?? "viewer").toString();
  const maxUses = parseInt((formData.get("max_uses") ?? "1").toString(), 10);

  if (!["editor", "viewer"].includes(role)) throw new Error("Invalid role");
  if (maxUses < 1 || maxUses > 100) throw new Error("Invalid max uses");

  const supabase = createClient();
  const ws = await getActiveWorkspace();
  if (!ws) throw new Error("No active workspace");

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData?.user) throw new Error("Unauthorized");

  // Generate a random token
  const rawToken = crypto.randomBytes(32).toString("hex");
  // Hash it with sha256 to store in the DB
  const hash = crypto.createHash("sha256").update(rawToken).digest("hex");

  // Expires in 30 days
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30);

  const { error } = await supabase.from("invite_links").insert({
    workspace_id: ws.id,
    invited_by: userData.user.id,
    invite_token_hash: hash,
    role,
    max_uses: maxUses,
    expires_at: expiresAt.toISOString(),
    status: "active",
  });

  if (error) throw new Error(error.message);

  revalidatePath("/members");
  return rawToken;
}

export async function revokeInviteAction(inviteId: string) {
  const supabase = createClient();
  const ws = await getActiveWorkspace();
  if (!ws) throw new Error("No active workspace");

  const { error } = await supabase
    .from("invite_links")
    .update({ status: "revoked", revoked_at: new Date().toISOString() })
    .eq("id", inviteId)
    .eq("workspace_id", ws.id);

  if (error) throw new Error(error.message);
  revalidatePath("/members");
}

export async function removeMemberAction(userId: string) {
  const supabase = createClient();
  const ws = await getActiveWorkspace();
  if (!ws) throw new Error("No active workspace");

  const { error } = await supabase
    .from("workspace_members")
    .delete()
    .eq("user_id", userId)
    .eq("workspace_id", ws.id);

  if (error) throw new Error(error.message);
  revalidatePath("/members");
}

export async function changeRoleAction(userId: string, newRole: string) {
  if (!["editor", "viewer"].includes(newRole)) throw new Error("Invalid role");

  const supabase = createClient();
  const ws = await getActiveWorkspace();
  if (!ws) throw new Error("No active workspace");

  const { error } = await supabase
    .from("workspace_members")
    .update({ role: newRole })
    .eq("user_id", userId)
    .eq("workspace_id", ws.id);

  if (error) throw new Error(error.message);
  revalidatePath("/members");
}
