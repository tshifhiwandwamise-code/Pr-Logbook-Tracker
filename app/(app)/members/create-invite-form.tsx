"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { createInviteLinkAction } from "./actions";

export function CreateInviteForm() {
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setToken(null);
    setError(null);
    setCopied(false);
    try {
      const formData = new FormData(e.currentTarget);
      const generatedToken = await createInviteLinkAction(formData);
      setToken(generatedToken);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create invite link.");
    } finally {
      setLoading(false);
    }
  }

  // Build the full invite URL when a token is available
  const inviteUrl = token ? `${window.location.origin}/invite/${token}` : "";

  async function copyToClipboard() {
    if (!inviteUrl) return;
    await navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    // Reset the "Copied!" label after 2 seconds
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Role selection */}
        <div>
          <Label htmlFor="role">Role</Label>
          <Select id="role" name="role" defaultValue="viewer" required>
            <option value="editor">Editor — can edit logs and upload evidence</option>
            <option value="viewer">Viewer — read-only access</option>
          </Select>
        </div>

        {/* Max uses */}
        <div>
          <Label htmlFor="max_uses">Max uses</Label>
          <Input
            type="number"
            id="max_uses"
            name="max_uses"
            min="1"
            max="100"
            defaultValue="1"
            required
          />
          <p className="mt-1 text-xs text-text-secondary">
            How many people can use this link before it's exhausted.
          </p>
        </div>

        {/* Inline error */}
        {error && (
          <p role="alert" className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}

        <Button type="submit" disabled={loading} className="w-full">
          {loading ? "Generating…" : "Generate invite link"}
        </Button>
      </form>

      {/* Show the generated link with a copy button */}
      {token && (
        <div className="rounded-md border border-border bg-surface p-3 space-y-2">
          <p className="text-xs font-medium text-text-primary">Invite link generated</p>
          <p className="text-xs text-text-secondary">
            Valid for 30 days. Copy and send it to the invitee — they must sign in first.
          </p>
          {/* Clickable URL field */}
          <Input
            readOnly
            value={inviteUrl}
            className="font-mono text-xs"
            onClick={(e) => (e.target as HTMLInputElement).select()}
            aria-label="Invite URL"
          />
          {/* Copy button */}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="w-full"
            onClick={copyToClipboard}
          >
            {copied ? "✓ Copied to clipboard" : "Copy link"}
          </Button>
        </div>
      )}
    </div>
  );
}
