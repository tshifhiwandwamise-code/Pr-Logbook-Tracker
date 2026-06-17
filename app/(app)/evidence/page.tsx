import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getActiveWorkspace } from "@/lib/workspace";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatBytes } from "@/lib/format";

export default async function EvidencePage() {
  const supabase = createClient();
  const ws = (await getActiveWorkspace())!;

  // Fetch all non-deleted evidence files for this workspace, newest first
  const { data: files, error } = await supabase
    .from("evidence_files")
    .select("id, file_name, description, tags, file_type, file_size_bytes, external_url, storage_path, created_at")
    .eq("workspace_id", ws.id)
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    // Surface the error gracefully rather than crashing
    return (
      <div className="mx-auto max-w-6xl px-6 py-8">
        <p className="text-sm text-danger">Failed to load evidence: {error.message}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      {/* Page header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Evidence</h1>
          <p className="mt-1 text-sm text-text-secondary">
            {files?.length ?? 0} file{files?.length !== 1 ? "s" : ""} in this workspace
          </p>
        </div>
        <Link href="/evidence/upload">
          <Button size="sm">+ Upload evidence</Button>
        </Link>
      </div>

      {files && files.length > 0 ? (
        <Card>
          <ul className="divide-y divide-border">
            {files.map((f) => (
              <li key={f.id} className="flex items-start justify-between gap-3 py-4">
                {/* Left: file info */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="truncate font-medium text-text-primary">{f.file_name}</span>
                    {f.file_type && <Badge tone="neutral">{f.file_type}</Badge>}
                  </div>
                  {f.description && (
                    <p className="mt-1 truncate text-xs text-text-secondary">{f.description}</p>
                  )}
                  {/* Tags rendered as small chips */}
                  {f.tags && f.tags.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {f.tags.map((t: string) => (
                        <span
                          key={t}
                          className="rounded-sm bg-background border border-border px-1.5 py-0.5 text-[10px] text-text-secondary"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right: meta + actions */}
                <div className="text-right text-xs text-text-secondary space-y-1 shrink-0">
                  {/* File size — only for uploaded files */}
                  {f.file_size_bytes ? (
                    <div>{formatBytes(f.file_size_bytes)}</div>
                  ) : null}
                  <div>{new Date(f.created_at).toLocaleDateString("en-ZA")}</div>

                  {/* Download link for stored files */}
                  {f.storage_path && (
                    <a
                      href={`/api/evidence/${f.id}/download`}
                      className="inline-block rounded-md border border-border bg-card px-2 py-1 text-xs text-text-primary hover:bg-surface transition-colors"
                    >
                      Download
                    </a>
                  )}

                  {/* External URL link */}
                  {f.external_url && (
                    <a
                      href={f.external_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-block text-accent-blue hover:underline"
                    >
                      External link →
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      ) : (
        <Card>
          <div className="py-8 text-center">
            <p className="text-sm text-text-secondary">No evidence files yet.</p>
            <p className="mt-1 text-xs text-text-secondary">
              Upload PDFs, photos, certificates, and more.
            </p>
            <div className="mt-4">
              <Link href="/evidence/upload">
                <Button size="sm">Upload your first file</Button>
              </Link>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
