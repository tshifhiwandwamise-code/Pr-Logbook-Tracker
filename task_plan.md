# task_plan.md — Master Build Plan
**Project:** NPC ProFile — Professional Registration Portfolio
**Framework:** B.L.A.S.T + A.N.T
**Status:** Blueprint Presented — Awaiting Approval to Begin Phase 2
**Last Updated:** 2026-06-17

---

## Phase Gate Legend
✅ Complete · ⚠️ Partial · ⏳ Not started · 🔴 Blocked · 🔒 Requires user approval before starting

---

## PHASE 1 — Audit & Blueprint ✅ COMPLETE

### Deliverables
- [x] Full codebase inspection (all routes, actions, migrations, components)
- [x] Confirmed cause of 2024 year restriction (3 independent layers)
- [x] Documented all defects (findings.md §4)
- [x] Updated claude.md (Project Constitution)
- [x] Updated gemini.md (Data Contract)
- [x] Updated task_plan.md (this file)
- [x] Updated progress.md
- [x] Blueprint presented to user

**Gate:** User approves blueprint → Phase 2 begins ⬅ CURRENT GATE

---

## PHASE 2 — Data Integrity & Bug Fixes 🔒 Awaiting Phase 1 gate

### Priority: CRITICAL
These fixes must land before any new feature work. The 2024 bug actively corrupts
the user's professional record by blocking historically valid entries.

### Workstream 2A — Fix the 2024 year restriction

**Acceptance criteria:**
- A June 2023 log can be created for a project starting May 2023
- The year input shows no minimum of 2024
- The server action accepts years from 2000
- The database accepts years from 2000

**Tasks:**
- [ ] Write migration `0005_date_fix_and_expansions.sql`:
  - Drop `CHECK (year BETWEEN 2024 AND 2100)` on `monthly_logs`
  - Add `CHECK (year BETWEEN 2000 AND 2100)`
  - Add `PrCPM` to `registration_category` enum
  - Add `projects_date_order` constraint on `projects`
  - Add `mapping_source` + `user_confirmed` columns to `competency_mappings`
- [ ] Update `app/(app)/logs/new/page.tsx`:
  - Remove `min="2024"` from year input
  - Add dynamic project period display after project selection
  - Add inline validation message (valid/invalid period)
- [ ] Update `app/(app)/logs/actions.ts`:
  - Replace `year < 2024` floor with project-date overlap validation
  - Fetch selected project dates in server action
  - Return actionable error messages for invalid periods

### Workstream 2B — Project date validation

**Tasks:**
- [ ] Update `app/(app)/projects/new/page.tsx`:
  - Add client-side check: end_date >= start_date
  - Display error inline before form submission
- [ ] Update `app/(app)/projects/actions.ts`:
  - Add server-side check: end_date >= start_date if both present
  - Throw clear error message

### Workstream 2C — Duplicate log detection

**Tasks:**
- [ ] Add cross-track duplicate advisory in `createMonthlyLogAction`:
  - Query for same project + year + month (any track)
  - Return advisory warning, not hard block
  - Allow override with reason logged

### Workstream 2D — PrCPM track support

**Tasks:**
- [ ] Add PrCPM to enum via migration 0005
- [ ] Add SACPCMP PrCPM option to track selection in `logs/new/page.tsx`
- [ ] Update `ensureRegistrationTrack` to handle PrCPM target_category

### Tests for Phase 2
- [ ] June 2023 within May 2023–July 2024 → valid
- [ ] April 2023 before May 2023 start → invalid with clear message
- [ ] August 2024 after July 2024 end → invalid with clear message
- [ ] May 2023 partial first month → valid
- [ ] Open-ended project (no end_date) → valid for current month
- [ ] end_date before start_date on project → blocked
- [ ] Duplicate same-project same-month → advisory shown

**Dependencies:** None  
**Risk:** Migration 0005 must be applied in exact order; rollback plan = restore CHECK constraint  
**Estimated scope:** ~150 lines of code changes + 1 migration file

---

## PHASE 3 — Shared Professional Record Architecture ⏳

### Goal
Ensure one monthly experience record can serve both ECSA and SACPCMP analysis
without requiring the user to type the same experience twice.

**Tasks:**
- [ ] Create `experience_instances` table (migration 0005 includes DDL)
- [ ] Add RLS policies for `experience_instances`
- [ ] Add `experience_instance_id` FK to `competency_mappings`
- [ ] Update log detail page to show experience instance extraction (manual first, AI later)
- [ ] Update competency mapping to work at instance level, not just log level
- [ ] Update dashboard counts to use instance counts, not log counts

**Dependencies:** Phase 2 complete  
**Risk:** Existing competency_mappings have no instance link — backfill is optional (nullable FK)

---

## PHASE 4 — Experience Analysis Engine ⏳

### Goal
Build the analysis pipeline that produces coverage assessments and powers the dashboard.

**Workstream 4A — Deterministic coverage calculator**
- [ ] `lib/analysis/calculateOutcomeCoverage.ts`:
  - Input: workspace_id + registration_track_id
  - Output: coverage label + counts per competency
  - Logic: count distinct instances, projects, months, evidence; apply thresholds
  - All deterministic — no AI in this module
- [ ] Create `competency_analysis_snapshots` table (migration 0005 includes DDL)
- [ ] Store snapshot after each analysis run
- [ ] Dashboard consumes latest snapshot

**Workstream 4B — AI experience extraction (scaffolded with stubs)**
- [ ] `lib/analysis/extractExperienceInstances.ts`:
  - Stub: return user's raw text as single instance
  - Later: AI call to Claude/OpenAI
- [ ] `lib/analysis/suggestCompetencyMappings.ts`:
  - Stub: no suggestions
  - Later: AI call with competency descriptions as context
- [ ] Log workflow step 3 (experience extraction) uses these stubs

**Workstream 4C — Anti-gaming detection**
- [ ] `lib/analysis/detectDuplicateContent.ts`:
  - Flag: same executive_summary text across 2+ logs
  - Flag: same experience title mapped to same competency 3+ times
  - Present as advisory, not block

**Dependencies:** Phase 3 complete  
**Risk:** AI integration cost — keep stubs until provider confirmed (Q3)

---

## PHASE 5 — Development Partner & Recommendations ⏳

**Tasks:**
- [ ] `lib/analysis/generateDevelopmentRecommendations.ts`:
  - Input: latest coverage snapshot
  - Identify competencies with 'Limited' or 'No evidence' status
  - Generate actionable recommendation text
  - Store in `development_recommendations` table
- [ ] Dashboard: "Focus for this month" section (top 1 recommendation)
- [ ] Dashboard: "Attention required" section (max 5 items)
- [ ] Recommendation management page: accept / dismiss / postpone / complete
- [ ] In-app reminder centre (in-app only in V1)

**Dependencies:** Phase 4 complete

---

## PHASE 6 — Multi-Step Log Workflow ⏳

Replace the single-step form with the 6-step structured process:

- [ ] Step 1: Context (project, period, role, track, supervisor)
  - Project selection shows project period immediately
  - Period validated in real time against project dates
- [ ] Step 2: Experience narrative (executive summary, activities, responsibilities,
  problems, analysis, decisions, results, lessons)
- [ ] Step 3: Experience extraction (manual instance entry + AI suggestions later)
- [ ] Step 4: Competency mapping (suggested mappings + user confirmation)
- [ ] Step 5: Evidence (upload + link to instances)
- [ ] Step 6: Review (validation summary → Save draft / Submit / Confirm)

**Dependencies:** Phase 3 + 4

---

## PHASE 7 — UI Redesign (Professional Light Theme) ⏳

### Goal
Implement the professional SaaS design from claude.md §12.1:
- Soft-grey outer background (#F2F3EF)
- White rounded cards
- Dark sidebar (#172824)
- Professional colour palette
- ECSA accent: blue (#3568B8) · SACPCMP accent: amber (#C4934A)

**Tasks:**
- [ ] Update `app/globals.css` design tokens (add light-mode professional theme)
- [ ] Update `tailwind.config.ts` with new semantic tokens
- [ ] Redesign authenticated layout (sidebar + topbar)
- [ ] Redesign dashboard
- [ ] Redesign project list and detail
- [ ] Redesign log creation and detail
- [ ] Redesign competency tracker
- [ ] Ensure responsive at mobile/tablet/desktop
- [ ] WCAG AA contrast check on both themes

**Dependencies:** Phase 2 minimum (can run in parallel with Phases 3–5)

---

## PHASE 8 — Excel Import ⏳ (Deferred)

Import the user's existing monthly ECSA workbook.

**Tasks:**
- [ ] Inspect Excel workbook structure (user uploads sample)
- [ ] `lib/import/parseExcelWorkbook.ts`
- [ ] Import preview UI (sheet → field mapping)
- [ ] Identify missing projects and ambiguous dates
- [ ] Duplicate detection against existing records
- [ ] Confirm + import
- [ ] Flag imported records as 'needs_review' until user confirms

**Dependencies:** Phase 3 (shared record architecture)

---

## PHASE 9 — Evidence Library, Reviews & Reports ⏳

- [ ] Evidence library redesign (filter by project, log, type, date)
- [ ] Reviewer invitation flow (mentor/supervisor)
- [ ] Comment and confirmation on records
- [ ] Report generation: monthly PDF + DOCX
- [ ] Report generation: ECSA outcome report
- [ ] Report generation: SACPCMP competency report
- [ ] Report generation: gap analysis report
- [ ] Report history and versioning

---

## PHASE 10 — Production Hardening ⏳

- [ ] Multi-account RLS regression tests
- [ ] Security review (exposed endpoints, token handling)
- [ ] POPIA cross-border disclosure on /privacy and /terms
- [ ] Byte-stable PDF/DOCX export verification
- [ ] Accessibility audit (axe/lighthouse, WCAG AA)
- [ ] Performance review (Vercel analytics)
- [ ] Backup and disaster-recovery verification
- [ ] Maintenance documentation

---

## Open Decisions (require user input before implementation)

| # | Question | Blocks |
|---|---|---|
| Q1 | PrCPM in current build or deferred? | Phase 2 scope |
| Q2 | Light-mode design: replace dark or both themes simultaneously? | Phase 7 |
| Q3 | AI provider: Anthropic or OpenAI? Connected now or stub first? | Phase 4 |
| Q4 | Excel import: scope to current build or dedicate a future session? | Phase 8 timing |
| Q5 | Duplicate log: advisory warning (override allowed) or hard block? | Phase 2 |

---

## Risk Register

| # | Risk | Mitigation |
|---|---|---|
| R1 | Migration 0005 fails on production | Test on staging; keep rollback script |
| R2 | AI provider costs at scale | Stub analysis first; add AI in Phase 4 |
| R3 | SACPCMP framework changes | Framework stored as data, not hard-coded enum |
| R4 | Report determinism breaks | Version report templates; test on identical input |
| R5 | Shared links leak data | Hashed tokens, expiry, audit log (already implemented) |
| R6 | Excel import data quality | Preview + confirm flow; flag ambiguous records |
| R7 | Breaking existing logs during migration | Test year constraint change carefully; no data is deleted |
