-- 0005_date_fix_and_expansions.sql
-- Phase 2 — Data integrity & bug fixes
-- Applied: 2026-06-17
--
-- Changes:
--   1. Fix monthly_logs year CHECK: 2024 → 2000 lower bound
--   2. Add PrCPM to registration_category enum
--   3. Add end_date >= start_date constraint on projects
--   4. Add mapping_source + user_confirmed to competency_mappings
--   5. Create experience_instances table
--   6. Create development_recommendations table
--   7. Create competency_analysis_snapshots table
--
-- Safe to re-run: all DDL uses IF NOT EXISTS or OR REPLACE / conditional guards.

set search_path = public, extensions;

-- ══════════════════════════════════════════════════════════════════
-- 1. Fix year lower bound on monthly_logs
--    Old: CHECK (year BETWEEN 2024 AND 2100)   ← blocks valid 2022/2023 history
--    New: CHECK (year BETWEEN 2000 AND 2100)
-- ══════════════════════════════════════════════════════════════════
alter table public.monthly_logs drop constraint if exists monthly_logs_year_check;
alter table public.monthly_logs add constraint monthly_logs_year_check
  check (year between 2000 and 2100);

-- ══════════════════════════════════════════════════════════════════
-- 2. Add PrCPM to registration_category enum
--    (enum values cannot be removed once added — PrCPM is a confirmed pathway)
-- ══════════════════════════════════════════════════════════════════
do $$ begin
  if not exists (
    select 1 from pg_enum
    join pg_type on pg_type.oid = pg_enum.enumtypid
    where pg_type.typname = 'registration_category'
      and pg_enum.enumlabel = 'PrCPM'
  ) then
    alter type public.registration_category add value 'PrCPM';
  end if;
end $$;

-- ══════════════════════════════════════════════════════════════════
-- 3. Enforce end_date >= start_date on projects
--    (verified: zero existing violations before applying)
-- ══════════════════════════════════════════════════════════════════
do $$ begin
  if not exists (
    select 1 from information_schema.table_constraints
    where table_schema = 'public'
      and table_name = 'projects'
      and constraint_name = 'projects_date_order'
  ) then
    alter table public.projects add constraint projects_date_order
      check (end_date is null or end_date >= start_date);
  end if;
end $$;

-- ══════════════════════════════════════════════════════════════════
-- 4. Add mapping provenance columns to competency_mappings
--    mapping_source: tracks whether mapping was user-selected or AI-suggested
--    user_confirmed: false = AI suggestion awaiting user confirmation
-- ══════════════════════════════════════════════════════════════════
alter table public.competency_mappings
  add column if not exists mapping_source text not null default 'USER_SELECTED',
  add column if not exists user_confirmed  boolean not null default true;

-- Add check constraint for valid mapping_source values
do $$ begin
  if not exists (
    select 1 from information_schema.table_constraints
    where table_schema = 'public'
      and table_name = 'competency_mappings'
      and constraint_name = 'competency_mappings_source_check'
  ) then
    alter table public.competency_mappings add constraint competency_mappings_source_check
      check (mapping_source in (
        'USER_SELECTED',
        'AI_SUGGESTED',
        'AI_CONFIRMED_BY_USER',
        'MENTOR_CONFIRMED',
        'ADMIN_ASSIGNED'
      ));
  end if;
end $$;

-- ══════════════════════════════════════════════════════════════════
-- 5. experience_instances
--    Distinct professional activities extracted from a monthly log.
--    One log may contain multiple instances; each maps to competencies.
-- ══════════════════════════════════════════════════════════════════
create table if not exists public.experience_instances (
  id                  uuid primary key default gen_random_uuid(),
  workspace_id        uuid not null references public.workspaces(id) on delete cascade,
  monthly_log_id      uuid not null references public.monthly_logs(id) on delete cascade,
  title               text not null,
  description         text,
  activity_type       text,   -- inspection | analysis | coordination | decision | design | reporting | management | other
  responsibility_type text,   -- supported | supervised | independent | led | directed
  complexity_level    text,   -- routine | moderate | complex
  independence_level  text,   -- observed | assisted | participated | contributed | performed
  decision_authority  text,   -- none | advisory | joint | sole
  outcome             text,
  result              text,
  extraction_source   text not null default 'USER_CREATED',
  -- USER_CREATED | AI_SUGGESTED | AI_CONFIRMED_BY_USER
  ai_confidence       numeric(3,2) check (ai_confidence is null or (ai_confidence >= 0 and ai_confidence <= 1)),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

drop trigger if exists trg_experience_instances_updated on public.experience_instances;
create trigger trg_experience_instances_updated
  before update on public.experience_instances
  for each row execute procedure public.touch_updated_at();

-- Link competency_mappings to experience instances (nullable — existing mappings unaffected)
alter table public.competency_mappings
  add column if not exists experience_instance_id uuid references public.experience_instances(id) on delete set null;

-- RLS
alter table public.experience_instances enable row level security;
drop policy if exists ws_read   on public.experience_instances;
drop policy if exists ws_write  on public.experience_instances;
drop policy if exists ws_update on public.experience_instances;
drop policy if exists ws_delete on public.experience_instances;

create policy ws_read on public.experience_instances for select using (
  has_workspace_role(workspace_id, array['owner','editor','viewer']::workspace_role[])
);
create policy ws_write on public.experience_instances for insert with check (
  has_workspace_role(workspace_id, array['owner','editor']::workspace_role[])
);
create policy ws_update on public.experience_instances for update
  using (has_workspace_role(workspace_id, array['owner','editor']::workspace_role[]))
  with check (has_workspace_role(workspace_id, array['owner','editor']::workspace_role[]));
create policy ws_delete on public.experience_instances for delete using (
  has_workspace_role(workspace_id, array['owner']::workspace_role[])
);

-- Audit trigger
drop trigger if exists trg_audit on public.experience_instances;
create trigger trg_audit
  after insert or update or delete on public.experience_instances
  for each row execute procedure public.log_audit_event();

-- ══════════════════════════════════════════════════════════════════
-- 6. development_recommendations
--    System-generated gap-based guidance for the candidate.
-- ══════════════════════════════════════════════════════════════════
create table if not exists public.development_recommendations (
  id                    uuid primary key default gen_random_uuid(),
  workspace_id          uuid not null references public.workspaces(id) on delete cascade,
  user_id               uuid not null,
  competency_id         uuid not null references public.competencies(id) on delete cascade,
  registration_track_id uuid not null references public.registration_tracks(id) on delete cascade,
  title                 text not null,
  reason                text not null,
  recommended_action    text not null,
  suggested_exposure    text,
  priority              int not null default 50 check (priority between 1 and 100),
  target_month          date,   -- first day of the suggested focus month
  status                text not null default 'pending',
  -- pending | accepted | dismissed | postponed | completed
  user_response         text,
  completed_at          timestamptz,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

drop trigger if exists trg_dev_recs_updated on public.development_recommendations;
create trigger trg_dev_recs_updated
  before update on public.development_recommendations
  for each row execute procedure public.touch_updated_at();

-- RLS
alter table public.development_recommendations enable row level security;
drop policy if exists ws_read   on public.development_recommendations;
drop policy if exists ws_write  on public.development_recommendations;
drop policy if exists ws_update on public.development_recommendations;
drop policy if exists ws_delete on public.development_recommendations;

create policy ws_read on public.development_recommendations for select using (
  has_workspace_role(workspace_id, array['owner','editor','viewer']::workspace_role[])
);
create policy ws_write on public.development_recommendations for insert with check (
  has_workspace_role(workspace_id, array['owner','editor']::workspace_role[])
);
create policy ws_update on public.development_recommendations for update
  using (has_workspace_role(workspace_id, array['owner','editor']::workspace_role[]))
  with check (has_workspace_role(workspace_id, array['owner','editor']::workspace_role[]));
create policy ws_delete on public.development_recommendations for delete using (
  has_workspace_role(workspace_id, array['owner']::workspace_role[])
);

-- ══════════════════════════════════════════════════════════════════
-- 7. competency_analysis_snapshots
--    Stores point-in-time coverage analysis so historical dashboard
--    states remain reproducible when the scoring model changes.
-- ══════════════════════════════════════════════════════════════════
create table if not exists public.competency_analysis_snapshots (
  id                       uuid primary key default gen_random_uuid(),
  workspace_id             uuid not null references public.workspaces(id) on delete cascade,
  registration_track_id    uuid not null references public.registration_tracks(id) on delete cascade,
  analysis_date            date not null,
  framework_version        text not null default 'ECSA_R02_PE_v1',
  algorithm_version        text not null default 'deterministic_v1',
  total_logs_analysed      int not null default 0,
  total_instances_analysed int not null default 0,
  -- outcome_results is a JSONB map: { "O1": { log_count, instance_count, project_count,
  --   month_count, evidence_count, responsibility_range, coverage_label,
  --   coverage_explanation, gap_identified, gap_description } }
  outcome_results          jsonb not null default '{}',
  overall_observations     text,
  limitations              text,
  created_at               timestamptz not null default now()
);

-- RLS
alter table public.competency_analysis_snapshots enable row level security;
drop policy if exists ws_read  on public.competency_analysis_snapshots;
drop policy if exists ws_write on public.competency_analysis_snapshots;

create policy ws_read on public.competency_analysis_snapshots for select using (
  has_workspace_role(workspace_id, array['owner','editor','viewer']::workspace_role[])
);
create policy ws_write on public.competency_analysis_snapshots for insert with check (
  has_workspace_role(workspace_id, array['owner','editor']::workspace_role[])
);
