"use client";

import { useFormState, useFormStatus } from "react-dom";
import { useState, useMemo } from "react";
import { createProjectAction, type ProjectFormState } from "../actions";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import Link from "next/link";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Creating…" : "Create project"}
    </Button>
  );
}

const initialState: ProjectFormState = { error: null };

export default function NewProjectPage() {
  const [state, formAction] = useFormState(createProjectAction, initialState);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const dateOrderError = useMemo(() => {
    if (!startDate || !endDate) return null;
    return new Date(endDate) < new Date(startDate)
      ? "End date cannot be before the start date."
      : null;
  }, [startDate, endDate]);

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <h1 className="mb-1 text-2xl font-semibold">New project</h1>
      <p className="mb-6 text-sm text-text-secondary">
        A project is the contract or assignment you will log monthly experience against.
        Setting accurate start and end dates enables period validation when you create
        monthly logs.
      </p>

      <Card>
        <form action={formAction} className="space-y-5">
          {/* Name */}
          <div>
            <Label htmlFor="project_name">Project name *</Label>
            <Input id="project_name" name="project_name" required maxLength={200} />
          </div>

          {/* Client + Employer */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="client">Client</Label>
              <Input id="client" name="client" maxLength={200} />
            </div>
            <div>
              <Label htmlFor="employer">Employer / contractor</Label>
              <Input id="employer" name="employer" maxLength={200} />
            </div>
          </div>

          {/* Location + Contract type */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="location">Location</Label>
              <Input id="location" name="location" maxLength={200} />
            </div>
            <div>
              <Label htmlFor="contract_type">Contract type</Label>
              <Input
                id="contract_type"
                name="contract_type"
                placeholder="e.g. JBCC PBA, FIDIC Red Book, NEC4 ECC"
                maxLength={200}
              />
            </div>
          </div>

          {/* Start date + End date */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="start_date">Start date</Label>
              <Input
                id="start_date"
                name="start_date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
              <p className="mt-1 text-xs text-text-secondary">
                Controls which months are valid for logs on this project.
              </p>
            </div>
            <div>
              <Label htmlFor="end_date">End date</Label>
              <Input
                id="end_date"
                name="end_date"
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(e) => setEndDate(e.target.value)}
              />
              <p className="mt-1 text-xs text-text-secondary">
                Leave blank if the project is ongoing.
              </p>
            </div>
          </div>

          {/* Date order error */}
          {dateOrderError && (
            <div
              role="alert"
              className="rounded-md border border-accent-red/30 bg-accent-red/10 px-4 py-3 text-sm text-accent-red"
            >
              {dateOrderError}
            </div>
          )}

          {/* Role + Value */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="user_role">Your role on this project</Label>
              <Input
                id="user_role"
                name="user_role"
                placeholder="e.g. Site Engineer, Construction Manager"
                maxLength={200}
              />
            </div>
            <div>
              <Label htmlFor="project_value_zar">Project value (ZAR)</Label>
              <Input
                id="project_value_zar"
                name="project_value_zar"
                type="number"
                min="0"
                step="0.01"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description">Project description</Label>
            <Textarea id="description" name="description" rows={4} />
          </div>

          {/* Server error */}
          {state?.error && (
            <div
              role="alert"
              className="rounded-md border border-accent-red/30 bg-accent-red/10 px-4 py-3 text-sm text-accent-red"
            >
              {state.error}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 border-t border-border pt-4">
            <SubmitButton />
            <Link href="/projects">
              <Button type="button" variant="secondary">
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}
