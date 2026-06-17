import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getActiveWorkspace } from "@/lib/workspace";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { NewLogForm } from "./new-log-form";

export default async function NewLogPage({
  searchParams,
}: {
  searchParams?: { project?: string };
}) {
  const supabase = createClient();
  const ws = (await getActiveWorkspace())!;

  // Fetch projects with their date ranges so the client form can validate
  const { data: projects } = await supabase
    .from("projects")
    .select("id, project_name, start_date, end_date")
    .eq("workspace_id", ws.id)
    .order("project_name");

  const projectList = projects ?? [];

  if (projectList.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-8">
        <h1 className="mb-1 text-2xl font-semibold">New monthly log</h1>
        <Card className="mt-6">
          <p className="text-sm text-text-secondary">
            You need at least one project before creating a monthly log.
          </p>
          <div className="mt-3">
            <Link href="/projects/new">
              <Button size="sm">Create a project first</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <h1 className="mb-1 text-2xl font-semibold">New monthly log</h1>
      <p className="mb-6 text-sm text-text-secondary">
        Capture what <em>you</em> personally did this month against a specific project and
        registration track.
      </p>

      <Card>
        <NewLogForm
          projects={projectList}
          defaultTrack={ws.default_registration_track}
          defaultProjectId={searchParams?.project}
        />
      </Card>
    </div>
  );
}
