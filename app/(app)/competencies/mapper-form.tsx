"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { mapCompetencyAction, removeCompetencyMappingAction } from "./actions";

export function MapperForm({
  competency,
  monthlyLogId,
  existingMapping,
  evidenceFiles,
  framework,
}: {
  competency: any;
  monthlyLogId: string;
  existingMapping?: any;
  evidenceFiles: any[];
  framework: string;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  // Store any error so the user knows something went wrong
  const [error, setError] = useState<string | null>(null);
  // Show a brief "Saved!" confirmation after a successful save
  const [saved, setSaved] = useState(false);

  // Choose rating options based on the active framework
  const isEcsa = framework === "ECSA_R02_PE";
  const ratingOptions = isEcsa
    ? ["CDC", "CDI", "CNDD", "CND", "X"]
    : ["Strong", "Moderate", "Limited", "None", "NA"];

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSaved(false);
    try {
      const formData = new FormData(e.currentTarget);
      // Append required hidden fields
      formData.append("monthly_log_id", monthlyLogId);
      formData.append("competency_id", competency.id);
      await mapCompetencyAction(formData);
      setSaved(true);
      // Auto-close the form after a short delay so the user sees the confirmation
      setTimeout(() => setOpen(false), 800);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRemove() {
    if (!existingMapping) return;
    setLoading(true);
    setError(null);
    try {
      await removeCompetencyMappingAction(existingMapping.id);
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Remove failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // Collapsed state — just a button
  if (!open) {
    return (
      <Button
        size="sm"
        variant={existingMapping ? "secondary" : "primary"}
        onClick={() => {
          setOpen(true);
          setError(null);
          setSaved(false);
        }}
      >
        {existingMapping ? "Edit mapping" : "Map to log"}
      </Button>
    );
  }

  return (
    <div className="mt-4 rounded-md border border-border bg-background p-4 text-left">
      <h4 className="mb-3 font-medium">
        Map to {competency.code}
        {existingMapping && (
          <span className="ml-2 text-xs text-text-secondary">(editing existing)</span>
        )}
      </h4>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Self-rating — options differ by framework */}
        <div>
          <Label>Self rating</Label>
          <Select name="self_rating" defaultValue={existingMapping?.self_rating || ""}>
            <option value="">— select —</option>
            {ratingOptions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </Select>
          {/* Hint: DB trigger enforces evidence for high ratings */}
          <p className="mt-1 text-xs text-text-secondary">
            {isEcsa
              ? "CDC and CDI ratings require linked evidence below."
              : "Strong and Moderate ratings require linked evidence below."}
          </p>
        </div>

        {/* Free-text justification */}
        <div>
          <Label>Statement / justification</Label>
          <Textarea
            name="user_statement"
            rows={3}
            defaultValue={existingMapping?.user_statement || ""}
            placeholder="Describe how this log entry demonstrates this competency…"
          />
        </div>

        {/* Optional evidence link */}
        <div>
          <Label>Link evidence (optional)</Label>
          <Select name="evidence_file_id" defaultValue={existingMapping?.evidence_file_id || ""}>
            <option value="">— none —</option>
            {evidenceFiles.map((f) => (
              <option key={f.id} value={f.id}>
                {f.file_name}
              </option>
            ))}
          </Select>
        </div>

        {/* Inline error message */}
        {error && (
          <p role="alert" className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}

        {/* Success confirmation */}
        {saved && (
          <p role="status" className="text-sm text-success">
            ✓ Mapping saved
          </p>
        )}

        {/* Action buttons */}
        <div className="flex justify-end gap-2 border-t border-border pt-4">
          {existingMapping && (
            <Button type="button" variant="danger" onClick={handleRemove} disabled={loading}>
              Remove
            </Button>
          )}
          <div className="flex-1" />
          <Button
            type="button"
            variant="ghost"
            onClick={() => setOpen(false)}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Saving…" : "Save mapping"}
          </Button>
        </div>
      </form>
    </div>
  );
}
