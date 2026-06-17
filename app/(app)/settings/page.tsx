import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth";
import { getActiveWorkspace } from "@/lib/workspace";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { saveProfileAction } from "./actions";

export default async function SettingsPage() {
  const user = await requireUser();
  const ws = (await getActiveWorkspace())!;
  const supabase = createClient();

  // Load the existing profile — may be null for brand-new users
  const { data: profile } = await supabase
    .from("user_profiles")
    .select("candidate_name, current_role, employer")
    .eq("user_id", user.id)
    .eq("workspace_id", ws.id)
    .is("target_registration_category", null) // we use a null-category row as the "general" profile
    .maybeSingle();

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Your professional profile and workspace preferences.
        </p>
      </div>

      {/* Workspace summary — read-only */}
      <div className="mb-6 rounded-md border border-border bg-surface p-4 text-sm">
        <div className="flex items-center justify-between">
          <span className="font-medium text-text-primary">{ws.workspace_name}</span>
          <div className="flex items-center gap-2">
            <Badge tone="neutral">{ws.role}</Badge>
            <Badge tone="info">{ws.default_registration_track}</Badge>
          </div>
        </div>
        <div className="mt-1 text-xs text-text-secondary font-mono">{user.email}</div>
      </div>

      {/* Professional profile — fields appear in PDF reports */}
      <Card>
        <h2 className="mb-1 text-lg font-semibold">Professional profile</h2>
        <p className="mb-5 text-sm text-text-secondary">
          These details appear in your monthly PDF reports and are reviewed by ECSA / SACPCMP
          assessors. Fill them in accurately.
        </p>

        <form action={saveProfileAction} className="space-y-4">
          {/* Full legal name */}
          <div>
            <Label htmlFor="candidate_name">Full name *</Label>
            <Input
              id="candidate_name"
              name="candidate_name"
              required
              maxLength={200}
              defaultValue={profile?.candidate_name ?? ""}
              placeholder="e.g. Jane Smith"
            />
            <p className="mt-1 text-xs text-text-secondary">
              As it appears on your ECSA / SACPCMP registration.
            </p>
          </div>

          {/* Role and employer — side by side on wider screens */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="current_role">Current role / designation</Label>
              <Input
                id="current_role"
                name="current_role"
                maxLength={200}
                defaultValue={profile?.current_role ?? ""}
                placeholder="e.g. Site Engineer"
              />
            </div>
            <div>
              <Label htmlFor="employer">Employer</Label>
              <Input
                id="employer"
                name="employer"
                maxLength={200}
                defaultValue={profile?.employer ?? ""}
                placeholder="e.g. XYZ Construction (Pty) Ltd"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Button type="submit">Save profile</Button>
          </div>
        </form>
      </Card>

      {/* Hint about supervisors — separate table in the DB */}
      <div className="mt-4 rounded-md border border-border bg-surface p-4 text-sm text-text-secondary">
        <p className="font-medium text-text-primary">Supervisors &amp; mentors</p>
        <p className="mt-1">
          Supervisor and mentor records are managed separately per project. They can be linked
          to your registration track on the Projects page (coming in a future update).
        </p>
      </div>
    </div>
  );
}
