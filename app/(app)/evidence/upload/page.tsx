// Server component — resolves the active workspace and current user,
// then renders the client UploadForm with the correct IDs injected.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getActiveWorkspace } from "@/lib/workspace";
import { UploadForm } from "./upload-form";

export default async function UploadEvidencePage() {
  const supabase = createClient();

  // Ensure the user is signed in
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Get the active workspace — this is the source of truth for workspace_id
  const ws = await getActiveWorkspace();
  if (!ws) redirect("/onboarding");

  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      <h1 className="mb-1 text-2xl font-semibold">Upload evidence</h1>
      <p className="mb-6 text-sm text-text-secondary">
        PDFs, photos, certificates, screenshots, programmes, contract instructions, RFIs…
      </p>

      {/* Pass server-resolved IDs so the client form never picks the wrong workspace */}
      <UploadForm workspaceId={ws.id} userId={user.id} />
    </div>
  );
}
