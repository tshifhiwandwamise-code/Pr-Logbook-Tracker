# findings.md — Audit & Research Log
**Project:** NPC ProFile — Professional Registration Portfolio
**Last Updated:** 2026-06-17
**Status:** Phase 1 Audit Complete — Blueprint Awaiting Approval

---

## 1. Technology Stack (confirmed by inspection)

| Layer | Technology | Version |
|---|---|---|
| Framework | Next.js App Router | 14.2.13 |
| Language | TypeScript | ^5.5.0 |
| Styling | Tailwind CSS | ^3.4.10 |
| Database | Supabase Postgres | 17.6.1 |
| Auth | Supabase Auth | @supabase/ssr ^0.5.0 |
| Storage | Supabase Storage | included |
| PDF | @react-pdf/renderer | ^4.0.0 |
| DOCX | docx | ^9.0.0 |
| ZIP | archiver | ^7.0.1 |
| Hosting | Vercel | vercel.json present |
| Region | eu-west-1 (Ireland) | amended from af-south-1 |
| Node | >=20.0.0 | package.json engines |

---

## 2. Application Structure (confirmed by inspection)

### 2.1 Route map

| Route | Type | Status |
|---|---|---|
| `/` | Public landing | ✅ Live (NPC ProFile landing rebuilt 2026-06-17) |
| `/login` | Public auth | ✅ Live (password + magic-link) |
| `/auth/callback` | Public | ✅ Live |
| `/auth/logout` | Public | ✅ Live |
| `/invite/[token]` | Public | ✅ Live |
| `/onboarding` | Authenticated | ✅ Live (workspace creation) |
| `/dashboard` | Authenticated | ✅ Live (basic — 4 metric cards + recent logs) |
| `/projects` | Authenticated | ✅ Live (list + create) |
| `/projects/new` | Authenticated | ✅ Live |
| `/logs` | Authenticated | ✅ Live (list) |
| `/logs/new` | Authenticated | ✅ Live (single-step form — **2024 bug here**) |
| `/logs/[id]` | Authenticated | ✅ Live (edit + finalize) |
| `/competencies` | Authenticated | ✅ Live (3-framework view + mapping) |
| `/evidence` | Authenticated | ✅ Live (list + upload) |
| `/members` | Authenticated | ✅ Live (invite management) |
| `/settings` | Authenticated | ✅ Live |
| `/api/reports/log/[id]` | Authenticated API | ✅ Live (PDF download) |
| `/api/evidence/[id]/download` | Authenticated API | ✅ Live (signed download) |

### 2.2 Component structure

```
app/
  (app)/              ← authenticated route group (layout has workspace guard)
  landing/            ← landing-page client components
  login/              ← public auth
  onboarding/         ← first-run workspace setup
components/
  ui/                 ← badge, button, card, input, label, select, textarea
  layout/             ← sidebar, topbar, theme-toggle
  reports/            ← LogReportPDF (react-pdf)
lib/
  auth.ts             ← requireUser() helper
  workspace.ts        ← getActiveWorkspace() helper
  supabase/           ← client, server, middleware
  utils/cn.ts
```

### 2.3 Authentication flow

- Supabase Auth: magic-link + password
- Middleware refreshes session on every request
- `requireUser()` / `getActiveWorkspace()` used in server actions + pages
- Workspace guard in `app/(app)/layout.tsx` redirects to `/onboarding` if no workspace

---

## 3. Database (confirmed — 24 tables, all RLS-enabled)

### 3.1 Tables

| Table | Purpose |
|---|---|
| workspaces | Multi-tenant root |
| workspace_members | Roles (owner/editor/viewer) |
| invite_links | Hashed invite tokens |
| shared_report_links | Hashed share tokens |
| evidence_files | File metadata + soft-delete |
| monthly_reports | Report records |
| user_accounts | Mirrors auth.users |
| user_profiles | Per-workspace candidate profile |
| supervisors | Supervisor registry |
| mentors | Mentor registry |
| registration_tracks | ECSA/SACPCMP track per user |
| projects | Projects with start/end dates |
| monthly_logs | Monthly experience records |
| reflections | Per-log reflection (1:1) |
| professional_development_activities | IPD/CPD entries |
| evidence_annexures | Annexure references |
| competencies | Seeded ECSA+SACPCMP outcomes (system rows: workspace_id=null) |
| competency_mappings | Log ↔ competency link with ratings |
| competency_scores | Calculated coverage per track |
| competency_crosswalks | OPS-14 → KA-9 crosswalk |
| ecsa_problem_solving_entries | ECSA problem-solving structured entries |
| ecsa_training_experience_periods | ECSA training periods |
| report_exports | Export records + file paths |
| audit_logs | Full mutation audit trail |

### 3.2 Seeded competencies (system rows, workspace_id=null)

- 11 ECSA R-02-PE outcomes (O1–O11)
- 9 SACPCMP_OFFICIAL_9 KAs (KA-01–KA-09)
- 14 SACPCMP_OPERATIONAL_14 operational areas (OPS-CM … OPS-CPD)
- 16 crosswalk rows (OPS-14 → KA-9)

### 3.3 Enums confirmed

registration_category, monthly_log_status, responsibility_level, evidence_file_type,
competency_framework, sacpcmp_framework_choice, report_status, report_export_type,
ipd_activity_type, registration_track_status, workspace_role, registration_track_type,
invite_status

---

## 4. CONFIRMED DEFECTS

### 4.1 CRITICAL — 2024 year restriction (3 independent layers)

**Symptom:** User cannot create a monthly log for any period before January 2024,
even when the selected project started in 2022 or 2023.

**Confirmed locations and exact code:**

| Layer | File | Line | Code |
|---|---|---|---|
| Frontend HTML | `app/(app)/logs/new/page.tsx` | 68 | `<Input ... type="number" min="2024" ...>` |
| Server action | `app/(app)/logs/actions.ts` | 54 | `if (year < 2024 || year > 2100) throw new Error("Invalid year");` |
| Database CHECK | `database/migrations/0002_v1_schema.sql` | 246 | `year int not null check (year between 2024 and 2100)` |

**All three layers must be fixed.** Removing only the HTML `min` attribute leaves the server
action and database constraint still blocking the insert.

**Correct fix:**
- Frontend: change `min="2024"` to a dynamic value derived from the selected project's start date
- Server action: replace hard year floor with project-date validation
- Database: add a new migration that drops the CHECK and replaces it with a trigger-enforced
  project-period validation

### 4.2 MAJOR — No project-period validation on monthly log date

There is zero validation that the selected month/year falls within the selected project's
start_date … end_date. A user can create a June 2030 log for a project that ended in 2024
without any warning.

### 4.3 MAJOR — No duplicate-log detection

The DB UNIQUE constraint is on `(workspace_id, user_id, registration_track_id, year, month)`.
A user can create duplicate logs by switching tracks, which is semantically wrong
(the same calendar month on the same project should warn regardless of track).

### 4.4 SIGNIFICANT — project end date not validated against start date

`createProjectAction` in `app/(app)/projects/actions.ts` accepts any end date without
checking it is not before start date. The DB has no constraint for this either.

### 4.5 SIGNIFICANT — No ExperienceInstance entity

The vision requires distinct experience instances to be extracted from each log for
accurate competency counting. The current schema stores only one flat text block per
field. There is no `experience_instances` table.

### 4.6 SIGNIFICANT — No AI analysis pipeline

No integration with any AI provider. No experience extraction, no competency suggestion,
no gap analysis. The schema has `competency_scores` and could support snapshots but
the analysis engine does not exist.

### 4.7 SIGNIFICANT — No DevelopmentRecommendation entity or engine

No gap identification, no monthly focus recommendations, no development goals.

### 4.8 MODERATE — Dashboard is minimal

4 metric cards + 5 recent logs. Missing: registration progress per track, attention
items, focus recommendation, project timeline, analysis date.

### 4.9 MODERATE — Multi-step log workflow not implemented

Current log creation is a single-step form. The vision specifies a 6-step workflow:
Context → Narrative → Experience Extraction → Competency Mapping → Evidence → Review.

### 4.10 MODERATE — No CompetencyAnalysisSnapshot entity

Analysis results are not stored historically. The `competency_scores` table exists but
has no timestamp grouping for historical comparison.

### 4.11 MODERATE — Design system mismatch

The current app uses a dark-only SaaS aesthetic (#0a0a0a background). The vision
specifies a professional light-mode-first design with specific tokens:
background #F2F3EF, cards white, sidebar #172824. This is a significant visual redesign.

### 4.12 MODERATE — No Excel import feature

No import pipeline for the user's existing Excel workbook.

### 4.13 MINOR — No framework version field on competencies

Competencies seed does not include a framework_version column. Required for future
framework changes and safe historic mapping.

### 4.14 MINOR — Track default hardcoded to PrCM

`ensureRegistrationTrack` in `logs/actions.ts` line 31 always creates SACPCMP track
with `target_category = 'PrCM'`. PrCPM is not supported.

### 4.15 MINOR — competency_mappings has no source/confirmation field

No `mapping_source` enum (USER_SELECTED / AI_SUGGESTED / AI_CONFIRMED_BY_USER etc.).
No `user_confirmed` boolean. AI suggestions could not be tracked separately from
user-confirmed mappings.

---

## 5. Security Assessment

| Item | Status |
|---|---|
| RLS on all 24 tables | ✅ |
| Audit log on all mutations | ✅ |
| Invite tokens hashed (SHA-256) | ✅ |
| Share link tokens hashed | ✅ |
| Storage signed URLs | ✅ (policy enforces membership) |
| Evidence soft-delete | ✅ |
| Password never in app tables | ✅ |
| No public evidence access | ✅ |
| `has_workspace_role` SECURITY DEFINER | ✅ (by design, documented) |
| PrCPM track not yet supported | ⚠️ hardcoded to PrCM |
| No rate limiting on log creation | ⚠️ minor — Supabase handles at DB level |

---

## 6. ECSA Framework (confirmed 2026-05-19, unchanged)

11 R-02-PE outcomes, seeded. Responsibility levels A–E. CDC/CDI/CNDD/CND/X reviewer ratings.

## 7. SACPCMP Framework (confirmed 2026-05-19, unchanged)

9 PMBOK KAs (official assessment). 14 operational areas (secondary vocabulary).
Crosswalk table maps OPS-14 → KA-9 with weight factors.

---

## 8. Open Questions Requiring User Input

| # | Question | Recommended Default |
|---|---|---|
| Q1 | Should PrCPM be added as a selectable registration track in the current build phase or deferred? | Add to track selection (low effort) |
| Q2 | Should the new professional light-mode design replace the dark theme, or should both themes be supported simultaneously? | Both themes, light as landing default, dark as app default |
| Q3 | Is an AI provider (Anthropic / OpenAI) already connected or should the analysis engine be scaffolded with deterministic stubs first? | Scaffold stubs first; plug AI in Phase 4 |
| Q4 | Should the Excel import be scoped to Phase 2 of this build or deferred to a later session? | Defer to Phase 7 (separate session) |
| Q5 | Should duplicate-log warnings be blocking (error) or advisory (warning + override)? | Advisory with override logged |

---

## 9. Source Index (carried forward from Session 1–3)

See previous entries in §6 of the pre-audit findings.md. No new external research
performed in this audit session. Research findings from Sessions 1–3 remain valid.
