-- REVIEW-ONLY DATABASE PATCH
-- Removes non-RLS table privileges from client roles.
-- Not executed. Review and convert to a timestamped migration before applying.
--
-- TRUNCATE bypasses row-level security entirely. REFERENCES and TRIGGER are
-- schema/table-management capabilities and are not required by the LIORVEN
-- browser client. Keep ordinary CRUD privileges intact; existing RLS policies
-- continue to decide which rows anon/authenticated can access or modify.
--
-- Apply to existing public base tables and to future tables created by the
-- two roles whose public-schema default ACLs were found to grant these rights.

begin;

do $$
declare
  r record;
begin
  for r in
    select schemaname, tablename
    from pg_tables
    where schemaname = 'public'
  loop
    execute format(
      'revoke truncate, references, trigger on table %I.%I from public, anon, authenticated',
      r.schemaname,
      r.tablename
    );
  end loop;
end
$$;

alter default privileges for role postgres in schema public
  revoke truncate, references, trigger on tables
  from public, anon, authenticated;

alter default privileges for role supabase_admin in schema public
  revoke truncate, references, trigger on tables
  from public, anon, authenticated;

commit;
