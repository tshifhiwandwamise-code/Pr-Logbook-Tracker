"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

// The upload kind — either a physical file or an external URL
type UploadKind = "file" | "url";

interface Props {
  // workspaceId is passed from the server component so we always
  // use the correct active workspace, not whatever is first in the DB
  workspaceId: string;
  userId: string;
}

export function UploadForm({ workspaceId, userId }: Props) {
  const router = useRouter();
  const [kind, setKind] = useState<UploadKind>("file");
  const [file, setFile] = useState<File | null>(null);
  const [externalUrl, setExternalUrl] = useState("");
  const [description, setDescription] = useState("");
  const [tagsCsv, setTagsCsv] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      // Parse comma-separated tags into an array
      const tags = tagsCsv
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const supabase = createClient();

      if (kind === "url") {
        // External URL — just insert a metadata record, no storage upload
        if (!externalUrl) throw new Error("URL required");
        const { error: insertErr } = await supabase.from("evidence_files").insert({
          workspace_id: workspaceId,
          uploaded_by: userId,
          file_name: externalUrl, // use URL as the file_name for display
          description: description || null,
          tags,
          file_type: "URL",
          external_url: externalUrl,
        });
        if (insertErr) throw insertErr;
      } else {
        // Physical file — upload to Supabase Storage, then insert metadata
        if (!file) throw new Error("Select a file");

        // Validate file size (max 10 MB)
        if (file.size > 10 * 1024 * 1024) throw new Error("File exceeds 10 MB limit");

        const ext = (file.name.split(".").pop() ?? "bin").toLowerCase();
        const fileType = inferFileType(ext);
        const ts = Date.now();
        // Sanitize the filename to avoid path issues in storage
        const safeName = file.name.replace(/[^\w.-]/g, "_");
        const path = `${workspaceId}/evidence/${ts}_${safeName}`;

        // Upload to the "evidence" private bucket
        const { error: uploadErr } = await supabase.storage
          .from("evidence")
          .upload(path, file, { contentType: file.type || undefined, upsert: false });
        if (uploadErr) throw uploadErr;

        // Compute SHA-256 checksum for immutability verification
        const checksum = await sha256(file);

        // Insert the evidence_files record
        const { error: insertErr } = await supabase.from("evidence_files").insert({
          workspace_id: workspaceId,
          uploaded_by: userId,
          file_name: file.name,
          description: description || null,
          tags,
          file_type: fileType,
          file_size_bytes: file.size,
          storage_path: path,
          checksum_sha256: checksum,
        });
        if (insertErr) {
          // If the DB insert fails, try to clean up the orphaned storage object
          await supabase.storage.from("evidence").remove([path]);
          throw insertErr;
        }
      }

      // Redirect to evidence list after a successful upload
      router.push("/evidence");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Upload type selector */}
        <div>
          <Label htmlFor="kind">Type</Label>
          <Select id="kind" value={kind} onChange={(e) => setKind(e.target.value as UploadKind)}>
            <option value="file">Upload a file</option>
            <option value="url">External URL (SharePoint, BIM360, etc.)</option>
          </Select>
        </div>

        {/* Conditionally show file picker or URL input */}
        {kind === "file" ? (
          <div>
            <Label htmlFor="file">File</Label>
            <input
              id="file"
              type="file"
              accept=".pdf,.docx,.xlsx,.csv,.txt,.png,.jpg,.jpeg,.eml"
              required
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="block w-full text-sm text-text-primary file:mr-3 file:rounded-md file:border file:border-border file:bg-card file:px-3 file:py-1.5 file:text-text-primary file:hover:bg-surface"
            />
            <p className="mt-1 text-xs text-text-secondary">PDF, DOCX, XLSX, CSV, TXT, PNG, JPG — max 10 MB.</p>
          </div>
        ) : (
          <div>
            <Label htmlFor="external_url">External URL</Label>
            <Input
              id="external_url"
              type="url"
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              placeholder="https://…"
              required
            />
          </div>
        )}

        {/* Description */}
        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="Brief description of this evidence…"
          />
        </div>

        {/* Tags */}
        <div>
          <Label htmlFor="tags">Tags (comma-separated)</Label>
          <Input
            id="tags"
            value={tagsCsv}
            onChange={(e) => setTagsCsv(e.target.value)}
            placeholder="payment, certificate, march"
          />
        </div>

        {/* Inline error message — shown only when upload fails */}
        {error && (
          <p role="alert" className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}

        {/* Submit / cancel */}
        <div className="flex gap-2">
          <Button type="submit" disabled={busy}>
            {busy ? "Uploading…" : "Upload"}
          </Button>
          <a href="/evidence">
            <Button type="button" variant="secondary">
              Cancel
            </Button>
          </a>
        </div>
      </form>
    </Card>
  );
}

// Map file extension → display type string
function inferFileType(ext: string): string {
  const map: Record<string, string> = {
    pdf: "PDF", docx: "DOCX", xlsx: "XLSX", csv: "CSV", txt: "TXT",
    png: "PNG", jpg: "JPG", jpeg: "JPEG", eml: "EMAIL",
  };
  return map[ext] ?? "TXT";
}

// Browser-native SHA-256 for the immutability checksum
async function sha256(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
