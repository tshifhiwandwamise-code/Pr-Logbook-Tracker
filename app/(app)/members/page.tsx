import { createClient } from "@/lib/supabase/server";
import { getActiveWorkspace } from "@/lib/workspace";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { removeMemberAction, changeRoleAction, revokeInviteAction } from "./actions";
import { CreateInviteForm } from "./create-invite-form";

export default async function MembersPage() {
  const supabase = createClient();
  const ws = (await getActiveWorkspace())!;

  // Fetch current members
  const { data: members } = await supabase
    .from("workspace_members")
    .select("id, user_id, role, joined_at, user_accounts(email, full_name)")
    .eq("workspace_id", ws.id)
    .order("joined_at", { ascending: true });

  // Fetch active/pending invite links
  const { data: invites } = await supabase
    .from("invite_links")
    .select("id, role, status, expires_at, uses_count, max_uses, created_at")
    .eq("workspace_id", ws.id)
    .order("created_at", { ascending: false });

  // Let's get the current user to see if they're the owner
  const { data: userData } = await supabase.auth.getUser();
  const currentUserId = userData?.user?.id;
  const isOwner = ws.owner_user_id === currentUserId;

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Workspace Members</h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase text-text-secondary">
                  <th className="pb-2 font-medium">User</th>
                  <th className="pb-2 font-medium">Role</th>
                  <th className="pb-2 font-medium">Joined</th>
                  {isOwner && <th className="pb-2 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {members?.map((m: any) => (
                  <tr key={m.id} className="text-text-primary">
                    <td className="py-3">
                      <div className="font-medium">{m.user_accounts?.full_name || "Unknown"}</div>
                      <div className="text-xs text-text-secondary">{m.user_accounts?.email}</div>
                    </td>
                    <td className="py-3">
                      <Badge tone={m.role === "owner" ? "info" : "neutral"}>{m.role}</Badge>
                    </td>
                    <td className="py-3">
                      {new Date(m.joined_at).toLocaleDateString("en-ZA")}
                    </td>
                    {isOwner && (
                      <td className="py-3 text-right">
                        {m.role !== "owner" && (
                          <div className="flex justify-end gap-2">
                            <form action={async () => {
                              "use server";
                              await changeRoleAction(m.user_id, m.role === "editor" ? "viewer" : "editor");
                            }}>
                              <Button size="sm" variant="secondary" type="submit">
                                Make {m.role === "editor" ? "Viewer" : "Editor"}
                              </Button>
                            </form>
                            <form action={async () => {
                              "use server";
                              await removeMemberAction(m.user_id);
                            }}>
                              <Button size="sm" variant="danger" type="submit">Remove</Button>
                            </form>
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <h2 className="mb-4 mt-8 text-xl font-semibold">Pending Invites</h2>
          {invites && invites.length > 0 ? (
            <Card>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs uppercase text-text-secondary">
                    <th className="pb-2 font-medium">Role</th>
                    <th className="pb-2 font-medium">Status</th>
                    <th className="pb-2 font-medium">Uses</th>
                    <th className="pb-2 font-medium">Expires</th>
                    {isOwner && <th className="pb-2 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {invites.map((inv: any) => (
                    <tr key={inv.id} className="text-text-primary">
                      <td className="py-3"><Badge tone="neutral">{inv.role}</Badge></td>
                      <td className="py-3">
                        <Badge tone={inv.status === "active" ? "success" : "warning"}>{inv.status}</Badge>
                      </td>
                      <td className="py-3">{inv.uses_count} / {inv.max_uses}</td>
                      <td className="py-3">{new Date(inv.expires_at).toLocaleDateString("en-ZA")}</td>
                      {isOwner && (
                        <td className="py-3 text-right">
                          {inv.status === "active" && (
                            <form action={async () => {
                              "use server";
                              await revokeInviteAction(inv.id);
                            }}>
                              <Button size="sm" variant="secondary" type="submit">Revoke</Button>
                            </form>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          ) : (
            <p className="text-sm text-text-secondary">No pending invites.</p>
          )}
        </div>

        <div>
          {isOwner && (
            <Card>
              <h3 className="mb-4 text-lg font-semibold">Create Invite Link</h3>
              <CreateInviteForm />
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
