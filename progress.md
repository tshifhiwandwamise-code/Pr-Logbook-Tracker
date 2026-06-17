# progress.md — Session Memory
**Project:** NPC ProFile — Professional Registration Portfolio
**Last Updated:** 2026-06-17

---

## 2026-05-19 — Sessions 1–3 (carried forward)

Phase 0–5 completed: initialization, discovery, research, schemas, handshake tests,
Next.js scaffold, full database migration applied. 24 tables live in production Supabase.

---

## 2026-06-01 — Session 4 (Landing page)

- Rebuilt public landing page as NPC ProFile with 5-tab pathway explorer.
- Build/lint/typecheck: all clean.

---

## 2026-06-17 — Session 5 (Audit)

- Full codebase inspection. All 5 memory files rewritten.
- Blueprint presented and approved.
- No application code changed.

---

## 2026-06-17 — Session 6 (Phase 2 — Bug fixes & data integrity)

### What was done

#### Layer 1 — Database (migration 0005 applied ✅)

| Change | Before | After |
|---|---|---|
| `monthly_logs.year` CHECK | 2024–2100 | 2000–2100 |
| `registration_category` enum | PrEng, PrTechEng, PrCM, PrPM | + PrCPM |
| `projects_date_order` constraint | missing | `end_date IS NULL OR end_date >= start_date` |
| `competency_mappings.mapping_source` | missing | text DEFAULT 'USER_SELECTED' |
| `competency_mappings.user_confirmed` | missing | boolean DEFAULT true |
| `competency_mappings.experience_instance_id` | missing | FK → experience_instances |
| `experience_instances` table | missing | created with RLS + audit trigger |
| `development_recommendations` table | missing | created with RLS |
| `competency_analysis_snapshots` table | missing | created with RLS |

Migration file: `database/migrations/0005_date_fix_and_expansions.sql`
Applied to project: `wnwkihbrteknhofstbze` — **success**

#### Layer 2 — Server action (`app/(app)/logs/actions.ts`)

- Changed year floor from `2024` to `2000`
- Added project-period overlap validation (fetches project dates, computes month overlap)
- Changed action signature to `(prevState, formData)` for `useFormState` pattern
- Returns `{ error: string | null }` instead of throwing
- Catches DB duplicate constraint (code 23505) and returns friendly message
- Added PrCPM support in `ensureRegistrationTrack`

#### Layer 3 — Frontend (`app/(app)/logs/new/`)

- Created `new-log-form.tsx` (client component):
  - Live project period display after project selection
  - Year min/max derived from project start/end dates
  - Real-time period validity feedback (green ✓ / red ✕) 
  - Submit button disabled when period is invalid
  - ECSA PrEng / SACPCMP PrCM / SACPCMP PrCPM track options
  - Inline server error display via `useFormState`
- Updated `page.tsx` (server component): passes projects with dates to form

#### Project form (`app/(app)/projects/`)

- Updated `actions.ts`: server-side `end_date >= start_date` validation, `useFormState` signature
- Rewrote `new/page.tsx` as client component with:
  - Live date order validation (`end_date >= start_date`)
  - `min` attribute on end_date input tied to start_date value
  - Inline error message before form submission

### Files changed

| File | Change |
|---|---|
| `database/migrations/0005_date_fix_and_expansions.sql` | New migration |
| `app/(app)/logs/actions.ts` | Updated — year floor, project validation, useFormState |
| `app/(app)/logs/new/new-log-form.tsx` | New client component |
| `app/(app)/logs/new/page.tsx` | Updated — passes project dates to form |
| `app/(app)/projects/actions.ts` | Updated — date order validation, useFormState |
| `app/(app)/projects/new/page.tsx` | Rewritten — client component with live validation |
| `progress.md` | Updated |

### Tests run

| Test | Result |
|---|---|
| `npm run typecheck` | ✅ Clean |
| `npm run lint` | ✅ No warnings or errors |
| `npm run build` | ✅ 18 pages compiled successfully |
| DB constraint year check | ✅ Confirmed: `CHECK (year >= 2000 AND year <= 2100)` |
| PrCPM enum value | ✅ Confirmed in `registration_category` |
| New tables | ✅ experience_instances, development_recommendations, competency_analysis_snapshots |
| New mapping columns | ✅ mapping_source, user_confirmed, experience_instance_id |

### Phase 2 acceptance criteria status

| Criterion | Status |
|---|---|
| June 2023 can be recorded for May 2023 project | ✅ DB + server + UI all fixed |
| Year field no longer has 2024 minimum | ✅ All 3 layers corrected |
| Periods validated against project dates | ✅ Server action + live client feedback |
| Invalid periods produce clear messages | ✅ Green/red inline, server error on submit |
| Frontend and backend validation agree | ✅ Same logic in both |
| End date not before start date | ✅ DB constraint + server action + live client |
| PrCPM track selectable | ✅ Enum added + form option added |
| mapping_source and user_confirmed on mappings | ✅ Columns added |

### Unresolved

- Open questions Q2–Q5 (see task_plan.md) — awaiting user input before Phases 3–7 begin
- Phase 3 (experience instances), Phase 4 (analysis engine), Phase 5 (recommendations) ready to begin

---

## Self-Annealing log

*(No errors in Phase 2)*
