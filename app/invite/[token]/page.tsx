import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { acceptInviteAction } from "./actions";
import crypto from "crypto";

export default async function InvitePage({ params }: { params: { token: string } }) {
  // The user must be signed in before they can accept an invite
  await requireUser();
  const token = params.token;

  // Look up the invite using the service role so we can read across RLS
  // (the invitee is not yet a workspace member, so normal RLS would deny the read)
  const adminSupabase = createAdminClient();
  const hash = crypto.createHash("sha256").update(token).digest("hex");

  const { data: invite } = await adminSupabase
    .from("invite_links")
    .select("role, status, expires_at, workspace_id, workspaces(workspace_name)")
    .eq("invite_token_hash", hash)
    .maybeSingle();

  // If invite not found or already used/revoked, show a clear message
  if (!invite) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-6 px-6 py-12">
        <Card className="w-full text-center">
          <p className="text-sm font-medium text-danger">Invalid invite link</p>
          <p className="mt-2 text-sm text-text-secondary">
            This invite link is invalid or has already been used. Ask the workspace owner to
            generate a new one.
          </p>
          <div className="mt-4">
            <a href="/dashboard">
              <Button variant="secondary" size="sm">Go to dashboard</Button>
            </a>
          </div>
        </Card>
      </div>
    );
  }

  const workspaceName = (invite.workspaces as any)?.workspace_name ?? "a workspace";
  const isExpired = invite.status !== "active" || new Date(invite.expires_at) < new Date();

  if (isExpired) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-6 px-6 py-12">
        <Card className="w-full text-center">
          <p className="text-sm font-medium text-warning">Invite expired or revoked</p>
          <p className="mt-2 text-sm text-text-secondary">
            This invite to <strong>{workspaceName}</strong> has expired or been revoked. Ask
            the workspace owner to create a new one.
          </p>
          <div className="mt-4">
            <a href="/dashboard">
              <Button variant="secondary" size="sm">Go to dashboard</Button>
            </a>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-6 px-6 py-12">
      {/* Header */}
      <div className="w-full text-center">
        <h1 className="text-2xl font-semibold">Workspace invitation</h1>
        <p className="mt-2 text-sm text-text-secondary">
          You have been invited to join a workspace.
        </p>
      </div>

      {/* Invite details card */}
      <Card className="w-full">
        <div className="space-y-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-text-secondary">Workspace</span>
            <span className="font-medium text-text-primary">{workspaceName}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-text-secondary">You will join as</span>
            <Badge tone={invite.role === "editor" ? "info" : "neutral"}>{invite.role}</Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-text-secondary">Link expires</span>
            <span className="text-text-primary">
              {new Date(invite.expires_at).toLocaleDateString("en-ZA")}
            </span>
          </div>
        </div>

        <div className="mt-6 border-t border-border pt-4">
          {/* Server action submits the raw token to the accept RPC */}
          <form
            action={async () => {
              "use server";
              await acceptInviteAction(token);
            }}
          >
            <Button type="submit" className="w-full">
              Accept invitation and join {workspaceName}
            </Button>
          </form>
          <p className="mt-3 text-center text-xs text-text-secondary">
            By accepting you agree to the workspace owner&apos;s terms of access.
          </p>
        </div>
      </Card>
    </div>
  );
}
