# gemini.md — Data Contract & Schema Law
**Project:** NPC ProFile — Professional Registration Portfolio
**Company:** Ndwamise Project Controls (NPC)
**Last Updated:** 2026-06-17
**Status:** Phase 1 Audit — Schema gaps documented, migration plan proposed

> This file is LAW for data structures. Every entity, field, enum, validation rule,
> and API payload shape is defined here. Code conforms to this file.
> Do not change field names, types, or enums without updating this file first.

---

## 1. Schema Version History

| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-05-19 | Initial bootstrap (6 tables) |
| 0.2 | 2026-05-19 | Full V1 schema (24 tables, seeds) |
| 0.3 | 2026-06-01 | Landing page content schema |
| 0.4 | 2026-06-17 | Audit — gap analysis, proposed migration 0005 |

---

## 2. Existing Entities (live in production — do not drop)

### 2.1 workspaces
```
id                       uuid PK
owner_user_id            uuid NOT NULL
workspace_name           text NOT NULL
default_registration_track registration_track_type NOT NULL DEFAULT 'ECSA'
description              text
storage_quota_bytes      bigint DEFAULT 5368709120
storage_used_bytes       bigint DEFAULT 0
primary_sacpcmp_framework sacpcmp_framework_choice DEFAULT 'SACPCMP_OFFICIAL_9'
created_at               timestamptz
updated_at               timestamptz
```

### 2.2 workspace_members
```
id           uuid PK
workspace_id uuid FK → workspaces
user_id      uuid NOT NULL
role         workspace_role NOT NULL
status       text DEFAULT 'active'
joined_at    timestamptz
created_at   timestamptz
updated_at   timestamptz
UNIQUE (workspace_id, user_id)
```

### 2.3 projects
```
id                uuid PK
workspace_id      uuid FK → workspaces
project_name      text NOT NULL
client            text
employer          text
location          text
contract_type     text
project_value_zar numeric(15,2)
start_date        date
end_date          date  ← NULL = active/open-ended
user_role         text
reporting_line    text
description       text
created_at        timestamptz
updated_at        timestamptz
```

**Validation rules:**
- `end_date >= start_date` when both are present (missing in current code — fix in 0005)

### 2.4 monthly_logs
```
id                     uuid PK
workspace_id           uuid FK → workspaces
user_id                uuid NOT NULL
registration_track_id  uuid FK → registration_tracks
project_id             uuid FK → projects
month                  int NOT NULL CHECK (1–12)
year                   int NOT NULL CHECK (2000–2100)  ← MUST change from (2024–2100)
status                 monthly_log_status DEFAULT 'draft'
executive_summary      text
key_activities         text
key_responsibilities   text
problems_encountered   text
decisions_made         text
outcomes_achieved      text
lessons_learned        text
next_month_actions     text
responsibility_level   responsibility_level  ← ECSA only
created_at             timestamptz
updated_at             timestamptz
UNIQUE (workspace_id, user_id, registration_track_id, year, month)
```

**Critical change required in migration 0005:**
- Drop `CHECK (year BETWEEN 2024 AND 2100)`
- Add `CHECK (year BETWEEN 2000 AND 2100)`
- Add trigger or server-side validation: reporting month must overlap project dates

### 2.5 registration_tracks
```
id                    uuid PK
workspace_id          uuid FK → workspaces
user_id               uuid NOT NULL
track_type            registration_track_type NOT NULL
target_category       registration_category NOT NULL
status                registration_track_status DEFAULT 'active'
started_on            date
target_submission_date date
created_at            timestamptz
updated_at            timestamptz
```

**Note:** `target_category` enum currently has: PrEng, PrTechEng, PrCM, PrPM
PrCPM is missing from the enum — must be added in migration 0005.

### 2.6 competencies (system rows: workspace_id = null)
```
id                  uuid PK
workspace_id        uuid (null = system default)
registration_track  registration_track_type NOT NULL
framework           competency_framework NOT NULL
code                text NOT NULL
title               text NOT NULL
description         text
category            text
sort_order          int DEFAULT 0
created_at          timestamptz
updated_at          timestamptz
UNIQUE (framework, code)
```

### 2.7 competency_mappings
```
id                   uuid PK
workspace_id         uuid FK → workspaces
monthly_log_id       uuid FK → monthly_logs
competency_id        uuid FK → competencies
evidence_file_id     uuid FK → evidence_files
evidence_annexure_id uuid FK → evidence_annexures
user_statement       text
self_rating          text  ← CDC/CDI/CNDD/CND/X (ECSA) or Strong/Moderate/Limited/None/NA (SACPCMP)
reviewer_rating      text
gap_action           text
responsibility_level responsibility_level  ← ECSA only
created_at           timestamptz
updated_at           timestamptz
```

**Missing fields — add in migration 0005:**
- `mapping_source` text DEFAULT 'USER_SELECTED'
  Values: USER_SELECTED | AI_SUGGESTED | AI_CONFIRMED_BY_USER | MENTOR_CONFIRMED | ADMIN_ASSIGNED
- `user_confirmed` boolean NOT NULL DEFAULT true
  (false = AI-suggested, awaiting user confirmation)
- `experience_instance_id` uuid FK → experience_instances (once that table exists)

### 2.8 evidence_files
```
id                    uuid PK
workspace_id          uuid FK → workspaces
uploaded_by           uuid NOT NULL
file_name             text NOT NULL
description           text
tags                  text[] DEFAULT '{}'
storage_path          text
file_size_bytes       bigint
checksum_sha256       text
file_type             evidence_file_type
external_url          text
upload_date           timestamptz DEFAULT now()
version               int DEFAULT 1
supersedes_id         uuid FK → evidence_files (self-ref)
deleted_at            timestamptz
deleted_by            uuid
monthly_log_id        uuid FK → monthly_logs
project_id            uuid FK → projects
registration_track_id uuid FK → registration_tracks
created_at            timestamptz
updated_at            timestamptz
```

---

## 3. Proposed New Entities (migration 0005)

### 3.1 experience_instances
```
id                    uuid PK DEFAULT gen_random_uuid()
workspace_id          uuid NOT NULL FK → workspaces
monthly_log_id        uuid NOT NULL FK → monthly_logs
title                 text NOT NULL
description           text
activity_type         text  ← inspection | analysis | coordination | decision | design | reporting | management | other
responsibility_type   text  ← supported | supervised | independent | led | directed
complexity_level      text  ← routine | moderate | complex
independence_level    text  ← observed | assisted | participated | contributed | performed
decision_authority    text  ← none | advisory | joint | sole
outcome               text
result                text
extraction_source     text DEFAULT 'USER_CREATED'
  Values: USER_CREATED | AI_SUGGESTED | AI_CONFIRMED_BY_USER
ai_confidence         numeric(3,2)  ← 0.00–1.00 (null if not AI-generated)
created_at            timestamptz NOT NULL DEFAULT now()
updated_at            timestamptz NOT NULL DEFAULT now()
```

### 3.2 development_recommendations
```
id                       uuid PK DEFAULT gen_random_uuid()
workspace_id             uuid NOT NULL FK → workspaces
user_id                  uuid NOT NULL
competency_id            uuid NOT NULL FK → competencies
registration_track_id    uuid NOT NULL FK → registration_tracks
title                    text NOT NULL
reason                   text NOT NULL
recommended_action       text NOT NULL
suggested_exposure       text
priority                 int DEFAULT 50  ← 1 (high) – 100 (low)
target_month             date  ← first day of suggested month
status                   text DEFAULT 'pending'
  Values: pending | accepted | dismissed | postponed | completed
user_response            text
completed_at             timestamptz
created_at               timestamptz NOT NULL DEFAULT now()
updated_at               timestamptz NOT NULL DEFAULT now()
```

### 3.3 competency_analysis_snapshots
```
id                          uuid PK DEFAULT gen_random_uuid()
workspace_id                uuid NOT NULL FK → workspaces
registration_track_id       uuid NOT NULL FK → registration_tracks
analysis_date               date NOT NULL
framework_version           text NOT NULL  ← e.g. 'ECSA_R02_PE_v1'
algorithm_version           text NOT NULL  ← e.g. 'deterministic_v1'
total_logs_analysed         int NOT NULL DEFAULT 0
total_instances_analysed    int NOT NULL DEFAULT 0
outcome_results             jsonb NOT NULL DEFAULT '{}'
overall_observations        text
limitations                 text
created_at                  timestamptz NOT NULL DEFAULT now()
```

**outcome_results JSONB schema:**
```json
{
  "O1": {
    "competency_id": "uuid",
    "code": "O1",
    "log_count": 4,
    "instance_count": 6,
    "project_count": 2,
    "month_count": 4,
    "evidence_count": 8,
    "responsibility_range": ["B", "D"],
    "coverage_label": "Developing evidence coverage",
    "coverage_explanation": "...",
    "gap_identified": true,
    "gap_description": "..."
  }
}
```

---

## 4. Enum Changes Required (migration 0005)

### 4.1 registration_category — add PrCPM
```sql
-- Current values: PrEng, PrTechEng, PrCM, PrPM
-- Add: PrCPM
ALTER TYPE registration_category ADD VALUE IF NOT EXISTS 'PrCPM';
```

---

## 5. Constraint Changes Required (migration 0005)

### 5.1 monthly_logs year CHECK
```sql
-- Remove old constraint
ALTER TABLE public.monthly_logs DROP CONSTRAINT IF EXISTS monthly_logs_year_check;
-- Add corrected constraint
ALTER TABLE public.monthly_logs ADD CONSTRAINT monthly_logs_year_check
  CHECK (year BETWEEN 2000 AND 2100);
```

### 5.2 projects end_date >= start_date
```sql
ALTER TABLE public.projects ADD CONSTRAINT projects_date_order
  CHECK (end_date IS NULL OR end_date >= start_date);
```

---

## 6. Validation Rules

### 6.1 Monthly log reporting period validation

**Rule:** A reporting month is valid when any part of that calendar month overlaps
the project duration.

```
reporting_month_start = MAKE_DATE(year, month, 1)
reporting_month_end   = reporting_month_start + INTERVAL '1 month' - INTERVAL '1 day'

VALID when:
  reporting_month_start <= COALESCE(project.end_date, '9999-12-31')
  AND
  reporting_month_end   >= COALESCE(project.start_date, '1900-01-01')
```

**Error message (invalid):**
```
"{Month} {Year} falls outside the {project_name} period of
{start_date_formatted} to {end_date_formatted}."
```

**Success message (valid):**
```
"{Month} {Year} falls within this project period."
```

### 6.2 Project date validation

```
start_date: required (recommend, not hard block)
end_date:   optional; if present must be >= start_date
```

### 6.3 Duplicate log detection

**Advisory warning when:**
- Same user + project + year + month already exists (any track)

**Hard block when:**
- Same user + project + year + month + registration_track_id already exists

---

## 7. API / Server Action Payload Shapes

### 7.1 createMonthlyLogAction (current — must be updated)
```typescript
{
  track: 'ECSA' | 'SACPCMP'
  project_id: string (uuid)
  month: number (1–12)
  year: number (2000–2100)    // ← change from 2024 floor
  executive_summary?: string
  key_activities?: string
  key_responsibilities?: string
}
```

### 7.2 createProjectAction (current — add validation)
```typescript
{
  project_name: string (required, max 200)
  client?: string
  employer?: string
  location?: string
  contract_type?: string
  start_date?: string (ISO date)
  end_date?: string (ISO date, must be >= start_date if present)
  user_role?: string
  description?: string
  project_value_zar?: number
}
```

---

## 8. Coverage Label Definitions

| Label | Meaning |
|---|---|
| No evidence recorded | Zero confirmed mappings for this competency |
| Limited evidence coverage | 1–2 distinct instances, single project |
| Developing evidence coverage | 3–5 distinct instances, mostly routine, limited evidence files |
| Moderate evidence coverage | 6–9 distinct instances, 2+ projects, some evidence files |
| Strong evidence coverage | 10+ distinct instances, 3+ projects, varied responsibility, evidence files present |
| Mentor review recommended | Coverage appears adequate but has gaps in independence or evidence quality |

*These thresholds are configurable. They do not represent ECSA or SACPCMP official standards.*

---

## 9. Landing Page Content Schema (carried forward from 2026-06-01)

See gemini.md §3 (Sections 3.1–3.8) — unchanged. Landing page implemented 2026-06-17.

---

## 10. Migration Plan

| Migration | File | Status |
|---|---|---|
| 0001_handshake_bootstrap.sql | ✅ Applied | 6-table bootstrap + RLS helpers |
| 0002_v1_schema.sql | ✅ Applied | 24-table full schema + seeds |
| 0003_app_runtime.sql | ✅ Applied | Workspace RPC + storage policies |
| 0004_fix_audit_trigger.sql | ✅ Applied | Audit trigger self-reference fix |
| 0005_date_fix_and_expansions.sql | ⏳ PENDING APPROVAL | Year constraint fix + PrCPM + mapping fields + new tables |
