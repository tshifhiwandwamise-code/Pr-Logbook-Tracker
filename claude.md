# claude.md — Project Constitution & Architecture Map
**Project:** NPC ProFile — Professional Registration Portfolio
**Company:** Ndwamise Project Controls (NPC)
**Framework:** B.L.A.S.T + A.N.T 3-Layer Architecture
**Status:** Phase 1 Audit Complete — Blueprint Presented 2026-06-17
**Last Updated:** 2026-06-17

> This file is **law**. Every code change must conform to the rules below.
> If business logic must change, update this file (and the relevant /architecture SOP)
> **before** changing code.

---

## 1. Product Purpose

NPC ProFile helps built-environment professionals pursuing registration with ECSA or
SACPCMP capture monthly project experience, organise evidence, map competencies, and
build a structured professional record they can use to prepare for formal assessment.

ProFile is a professional-development **companion**, not a registration authority.
It helps candidates prove what they have done. It does not guarantee, approve, or
certify any outcome.

---

## 2. Core Terminology

| Term | Definition |
|---|---|
| Workspace | A private multi-user environment containing one candidate's professional record |
| Registration Track | An ECSA or SACPCMP pathway (PrEng, PrCM, PrCPM) being pursued |
| Project | A contract or assignment against which monthly experience is recorded |
| Monthly Log | A structured record of what the candidate personally did during one calendar month on one project |
| Experience Instance | A distinct, named professional activity extracted from a monthly log narrative |
| Competency / Outcome | An ECSA outcome or SACPCMP knowledge area against which experience is mapped |
| Mapping | A confirmed link between an Experience Instance (or Monthly Log) and a Competency |
| Evidence | A file (PDF, photo, drawing, report, etc.) that supports a claim in a monthly log |
| Coverage Status | A plain-language label describing the strength and variety of evidence for a competency — NOT a registration verdict |
| Analysis Snapshot | A stored point-in-time analysis result so historical dashboard states remain reproducible |
| Development Recommendation | A system-generated suggestion for workplace exposure that would strengthen a weak competency area |

---

## 3. Architectural Invariants (must never be violated)

1. **Multi-tenant**: every domain table carries `workspace_id`. No cross-workspace data access.
2. **Data-first**: schemas and SOPs are approved before code is written.
3. **Deterministic core**: date validation, counts, percentages, duplicate detection,
   status transitions, scoring thresholds, and report generation are deterministic.
   No LLM in this path.
4. **AI is advisory only**: AI suggestions must be labelled, confirmable, rejectable,
   and stored with model/prompt version. They never alter official records automatically.
5. **Evidence is immutable**: once uploaded, the original file is never modified.
   Edits create new versions. Soft-delete only (30-day recovery).
6. **SOPs govern code**: `/architecture/*.md` SOPs are updated before or with the
   code they govern. Code never leads.
7. **RLS on every table**: no row is accessible outside its workspace without an
   explicit `SharedReportLink` or reviewer invitation.

---

## 4. User Roles and Permissions

| Role | Can do |
|---|---|
| owner | Full CRUD on all workspace data; invite management; delete workspace |
| editor | Create/edit logs, projects, evidence, mappings; cannot delete workspace |
| viewer | Read-only access to all workspace data |
| mentor *(V2)* | Read authorised logs/projects; comment; confirm mappings |
| reviewer *(V2)* | Same as mentor; can formally endorse records |

V1 roles: owner, editor, viewer only.

---

## 5. Business Rules

### 5.1 Project date rules
- `end_date >= start_date` (enforced at frontend, server action, and DB)
- Projects without `end_date` are treated as active (open-ended)
- Changing project dates must identify existing logs that would fall outside the new range

### 5.2 Monthly log date rules
- Reporting month is **valid** when any part of that calendar month overlaps the project duration:
  `reporting_month_start <= project_end_date AND reporting_month_end >= project_start_date`
- Future months (beyond current calendar month) are blocked by default
- Duplicate logs (same user + project + month + track) produce an advisory warning, not a hard block
- Duplicate overrides are logged with a reason

### 5.3 Experience instance rules
- One monthly log may contain multiple experience instances
- Each experience instance may map to one or more competencies
- Counts for dashboard and analysis use experience instances, not raw log counts

### 5.4 Mapping rules
- AI-suggested mappings have `mapping_source = 'AI_SUGGESTED'` and `user_confirmed = false`
- A mapping only becomes a confirmed record when the user explicitly confirms it
- High self-ratings (CDC, CDI, Strong, Moderate) require linked evidence

### 5.5 Coverage assessment rules
- Coverage is assessed across: distinct experience count, months of exposure,
  project count, responsibility range, evidence count, reflection quality, recency
- User-facing labels: No evidence · Limited · Developing · Moderate · Strong · Mentor review recommended
- Every label is accompanied by a plain-language explanation
- The platform NEVER states "outcome passed", "competency achieved", "ECSA approved",
  or "SACPCMP approved" unless an external decision is explicitly recorded

### 5.6 Anti-gaming rules
- Repeated identical text across logs is flagged, not rewarded
- Repeated routine tasks do not increase coverage strength at the same rate as
  progressively responsible or complex new experiences
- High counts with low diversity are identified and explained to the user

---

## 6. AI Use Boundaries

**AI is permitted for:**
- Extracting distinct experience instances from log narratives
- Suggesting competency outcome mappings (labelled as suggestions)
- Explaining why a competency may be relevant
- Estimating complexity, responsibility level, and evidence strength (as suggestions only)
- Rewriting draft descriptions in professional first-person language
- Identifying possibly missing detail in a log
- Generating contextual development recommendations

**AI is forbidden from:**
- Directly altering confirmed records without user confirmation
- Assigning official ratings or coverage statuses without deterministic calculation
- Accessing evidence file contents without explicit user action
- Making claims about registration probability or outcome

---

## 7. Registration Track Support

| Track | Body | Status |
|---|---|---|
| ECSA PrEng | ECSA | ✅ V1 |
| SACPCMP PrCM | SACPCMP | ✅ V1 |
| SACPCMP PrCPM | SACPCMP | ✅ V1 (add to track selection) |
| ECSA PrTechEng | ECSA | 🔜 V2 |
| SACPCMP PrPM | SACPCMP | 🔜 V2 |

---

## 8. ECSA Framework Rules

- 11 Outcomes (R-02-PE) in groups A–E
- Responsibility Levels: A (Exposed) → E (Performing)
- Reviewer rating scheme: CDC / CDI / CNDD / CND / X
- High ratings (CDC, CDI) require linked evidence
- Reports use first-person professional language

## 9. SACPCMP Framework Rules

- Primary assessment: 9 PMBOK KAs (SACPCMP_OFFICIAL_9)
- Secondary vocabulary: 14 operational areas (SACPCMP_OPERATIONAL_14)
- Crosswalk table maps operational → official with weight factors
- Internal readiness: Strong / Moderate / Limited / None / N/A
- Strong/Moderate ratings require linked evidence
- PrCM and PrCPM share the same competency framework; track is distinguished by role and scope

---

## 10. Evidence Handling Rules

- Supported types: PDF, DOCX, XLSX, CSV, TXT, PNG, JPG, JPEG, external URLs
- Original file stored once, never modified
- Soft-delete with 30-day recovery; hard-delete requires owner action + audit entry
- Annexures are derived references — one file can appear in multiple reports

---

## 11. Report Generation Rules

- Reports reproducible from confirmed log data + evidence annexures at generation time
- Status: draft → final → revised (final cannot be edited, only revised)
- Exports stored in Supabase Storage with signed URL access
- A4, print-ready, black-and-white friendly
- Never claim official registration approval

---

## 12. Design System (updated 2026-06-17)

### 12.1 Colour tokens (professional light-mode — target design)

```
Application background:   #F2F3EF
Card background:          #FFFFFF
Secondary surface:        #F8F8F5
Primary dark:             #183149
Primary action blue:      #3568B8
Muted teal:               #4E7D78
Soft amber accent:        #C4934A
Main text:                #17212B
Secondary text:           #617080
Border:                   #DEE3E2
Sidebar:                  #172824

Success:                  #4F8068
Draft:                    #C4934A
Warning:                  #C8753B
Error:                    #B85353
Information:              #4D78A8
```

### 12.2 Current dark theme (existing, keep for authenticated app in interim)

```
background: #0a0a0a  |  surface: #111111  |  card: #1a1a1a
border: #2a2a2a  |  text-primary: #ffffff  |  text-secondary: #a1a1aa
accent-blue: #3b82f6  |  accent-green: #10b981  |  accent-amber: #f59e0b
```

### 12.3 Design rules

- Card radius: 16px–20px
- Input radius: 10px–12px
- Button radius: 10px–12px
- Page gap: 24px · Card padding: 20px–24px · Border: 1px solid #DEE3E2
- Shadow: `box-shadow: 0 8px 30px rgba(23, 33, 43, 0.05)`
- Typography: Inter (current) or Plus Jakarta Sans
- WCAG AA contrast in both themes
- `prefers-reduced-motion` respected
- Minimum tap target 44×44px
- No colour-only meaning

---

## 13. Navigation (target sidebar)

Overview · Projects · Monthly Logs · ECSA · SACPCMP · Evidence · Development Plan · Reports · Reviews · Settings · Help

---

## 14. Database Conventions

- Every domain table: `workspace_id`, `created_at`, `updated_at` (auto-touched)
- Soft-delete: `deleted_at` + `deleted_by`
- RLS on every table; policies use `has_workspace_role()` helper
- Audit: `log_audit_event()` trigger on every mutable domain table
- Enum values cast explicitly in plpgsql (text → enum requires `::enum_type`)
- `current_role` is a Postgres reserved word — always quoted as `"current_role"`

---

## 15. Testing Conventions

- Date validation: test all boundary cases (see findings.md §4.1 for matrix)
- RLS: test with at least two distinct user accounts
- Duplicate detection: test same-project/same-month with and without track switch
- PDF/DOCX: test for non-trivial output and different-input differentiation
- Coverage analysis: test empty, low-diversity, high-diversity log sets

---

## 16. Anti-Patterns (forbidden)

- Fabricating professional experience, evidence, or competency scores
- Auto-assigning strong coverage without confirmed evidence
- Exposing user data across workspaces
- Public evidence access by default
- Producing code before schemas / SOPs are approved for that feature
- Using the word "passed", "certified", "ECSA approved", or "SACPCMP approved"
  unless an external decision is explicitly recorded
- AI directly modifying confirmed records without user confirmation

---

## 17. Locked Decisions (carried forward + updated 2026-06-17)

### 17.1 V1 Scope
- Registration tracks: ECSA PrEng, SACPCMP PrCM, SACPCMP PrCPM
- Access: invite-only (no public signup)
- Workspace roles (V1): owner, editor, viewer

### 17.2 Technology Stack
- Next.js 14 (App Router) + TypeScript + Tailwind CSS
- Supabase: Auth, Postgres, Storage, RLS
- Hosting: Vercel · Region: eu-west-1 (Ireland)
- PDF: @react-pdf/renderer · DOCX: docx · ZIP: archiver

### 17.3–17.9 (unchanged — see previous claude.md version)

---

## 18. Phase Gate Status (2026-06-17)

| Phase | Name | Status |
|---|---|---|
| 0 | Initialization | ✅ Complete |
| 1 | Blueprint / Discovery | ✅ Complete |
| 2 | Research (ECSA + SACPCMP) | ✅ Complete |
| 3 | Data schemas | ✅ Complete (24 tables live) |
| 4 | Architecture SOPs | ⚠️ Partial (7/11 SOPs exist) |
| 5 | Link / Handshakes | ✅ Complete (8/10 verified) |
| 6 | Application scaffold | ✅ Complete (Next.js + auth + basic routes) |
| 7 (new) | Bug fixes (date validation) | 🔴 BLOCKED — critical 2024 bug |
| 8 (new) | Core domain expansion | ⏳ Pending Phase 7 |
| 9 (new) | Experience analysis engine | ⏳ Pending Phase 8 |
| 10 (new) | Development partner / recommendations | ⏳ Pending Phase 9 |
| 11 (new) | UI redesign (professional light theme) | ⏳ Pending Phase 10 |
| 12 (new) | Excel import | ⏳ Deferred |
| 13 (new) | Evidence + reports + reviews | ⏳ Pending Phase 11 |
| 14 (new) | Production hardening | ⏳ Final |
