-- 0004_fix_audit_trigger.sql
-- Fix: log_audit_event() crashes on INSERT to the 'workspaces' table because
-- that table's primary key is 'id', not 'workspace_id'.
-- The trigger tries new.workspace_id → Postgres: "record new has no field workspace_id"
--
-- Solution: detect which table is firing the trigger and use the correct column
-- name to obtain the workspace UUID.

set search_path = public, extensions;

create or replace function public.log_audit_event()
returns trigger
language plpgsql security definer
set search_path = public, extensions
as $$
declare
  v_ws uuid;
  v_action text;
begin
  v_action := tg_op || ':' || tg_table_name;

  -- The 'workspaces' table is its own root — its PK is 'id', not 'workspace_id'.
  -- Every other audited table carries a 'workspace_id' FK column.
  if tg_table_name = 'workspaces' then
    if tg_op = 'DELETE' then
      v_ws := old.id;
    else
      v_ws := new.id;
    end if;
  else
    if tg_op = 'DELETE' then
      v_ws := old.workspace_id;
    else
      v_ws := new.workspace_id;
    end if;
  end if;

  -- If we still have no workspace UUID, skip the audit row (e.g. soft-null FK)
  if v_ws is null then return coalesce(new, old); end if;

  insert into public.audit_logs (workspace_id, user_id, action, entity_type, entity_id, metadata)
  values (
    v_ws,
    auth.uid(),
    v_action,
    tg_table_name,
    coalesce(new.id, old.id),
    case
      when tg_op = 'DELETE' then jsonb_build_object('deleted', to_jsonb(old))
      when tg_op = 'INSERT' then '{}'::jsonb
      else jsonb_build_object('changed', true)
    end
  );
  return coalesce(new, old);
end;
$$;

-- No trigger re-attachment needed — CREATE OR REPLACE updates the function body in place.
-- All existing triggers that call log_audit_event() will immediately use the fixed version.
