# landing_page.md — Architecture SOP
**SOP ID:** ARCH-LP-001
**Product:** NPC ProFile
**Last Updated:** 2026-06-01
**Status:** Active

---

## 1. Purpose

This SOP governs the structure, content, naming, and maintenance of the
public landing page at `/` for NPC ProFile. It defines what is allowed,
what is forbidden, and how the page integrates with the rest of the platform.

---

## 2. Product Naming Rules

| Context | Value |
|---------|-------|
| Full product name | NPC ProFile |
| Subtitle | Professional Registration Portfolio |
| Company short name | NPC |
| Company full name | Ndwamise Project Controls |
| Old name (forbidden in UI) | Pr Logbook Tracker |
| Browser tab title | NPC ProFile — Professional Registration Portfolio |

Rules:
- "NPC ProFile" is always written as two words with capital P and capital F.
- "Professional Registration Portfolio" is always the subtitle.
- Never use the old name "Pr Logbook Tracker" in any public-facing UI.
- The company name "Ndwamise Project Controls" may appear in footers and About sections.

---

## 3. Landing Page Route

| Property | Value |
|----------|-------|
| Route | `/` |
| File | `app/page.tsx` |
| Type | Server Component (no `"use client"`) |
| Auth required | No — fully public |

---

## 4. Landing Page Section Hierarchy

```
1. Navbar
2. Hero
3. Feature Cards (3)
4. "Build your first month" (how-it-works)
5. Pathway Tabs (id="pathways") ← client component
6. "Who it is for"
7. Final CTA
8. Footer
```

Order must not change without updating this SOP.

---

## 5. Content Hierarchy Rules

- H1: One per page. Hero headline only.
- H2: Section titles ("Build your first month", "Explore your pathway", "Who it is for", final CTA)
- H3: Card titles, tab section titles
- H4: Sub-section titles within tabs (e.g. "What you need to show")

---

## 6. Pathway Tabs Component

| Property | Value |
|----------|-------|
| File | `components/landing/pathway-tabs.tsx` |
| Directive | `"use client"` |
| State | `activeTab: number` (0–4) |
| Tabs | Overview, ECSA PrEng, SACPCMP PrCM, SACPCMP PrCPM, MentorLink |
| Section anchor | `id="pathways"` on the wrapping section |

Tab content is hard-coded. No API calls. No database reads.

---

## 7. MentorLink Integration Boundary

**Current phase:** MentorLink appears only as Tab 4 in the pathway tabs.
It is clearly marked "Coming Soon". No routing, no backend, no forms.

**Future phases (do not build yet):**
- Phase 2: `/mentorlink` route → candidate profile form
- Phase 3: Mentor matching engine + session booking

The boundary is enforced here. Any work beyond a static coming-soon tab
requires a new SOP and a new task_plan entry.

---

## 8. Wording Guardrails

REQUIRED phrases for pathway descriptions:
- "aligned to"
- "supports"
- "helps organise"
- "helps prepare"
- "evidence portfolio"
- "mentor/supervisor review"

FORBIDDEN claims:
- "guarantees registration"
- "ECSA endorsed" / "SACPCMP endorsed"
- "automatic CPD points"
- "official recognition"

REQUIRED for MentorLink CPD references:
- "may support CPD evidence where recognised"
- "subject to the relevant professional body, council, voluntary association, or programme requirements"

---

## 9. Design System Constraints

Inherited from `claude.md §17.7` and `globals.css`:
- Dark default, CSS variables from `:root.dark`
- Card radius: 12px (`rounded-xl`)
- Border: `var(--border)` = `#2a2a2a`
- Card background: `var(--card)` = `#1a1a1a`
- Accent blue: `#3b82f6` (primary gradient, CTAs)
- Accent green: `#10b981` (secondary, badges)
- Accent amber: `#f59e0b` (kickers, coming-soon)
- Text primary: `#ffffff`
- Text secondary: `#a1a1aa`

No glassmorphism on the landing page (reserved for modals and upload zones per claude.md §17.7).

---

## 10. Authenticated App Boundary

The landing page must NEVER:
- Import from `@/lib/auth` or `@/lib/workspace`
- Render authenticated components (Sidebar, Topbar)
- Read Supabase session state
- Import server-only modules that require auth

The landing page MAY:
- Link to `/login` (the sign-in page)
- Link to `#pathways` anchor via smooth scroll
- Use client components for purely presentational interactivity (tabs)

---

## 11. Maintenance Rules

When updating the landing page:
1. Update `gemini.md` content schema first.
2. Update this SOP if structure changes.
3. Update `task_plan.md` with the new task.
4. Make code changes.
5. Record in `progress.md`.

Do not change landing page content without updating `gemini.md` first.
