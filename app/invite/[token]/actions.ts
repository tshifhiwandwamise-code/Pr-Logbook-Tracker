"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function acceptInviteAction(token: string) {
  const supabase = createClient();
  
  const { data, error } = await supabase.rpc("accept_invite_link", {
    p_raw_token: token,
  });

  if (error) {
    throw new Error(error.message);
  }

  // The RPC returns the workspace_id that was joined
  const workspaceId = data;
  
  // Set the active workspace cookie to this workspace
  const { cookies } = await import("next/headers");
  cookies().set("active_workspace_id", workspaceId, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });

  revalidatePath("/", "layout");
  redirect("/dashboard");
}
