-- REVIEW-ONLY DATABASE PATCH
-- Tightens default EXECUTE privileges for future public-schema functions.
-- Not executed. Review and convert to a timestamped migration before applying.
--
-- New public RPCs must receive explicit EXECUTE grants for the exact client
-- roles that need them. This prevents future SECURITY DEFINER functions from
-- silently inheriting broad anon/authenticated execution rights.
-- Existing functions are not changed by this default-privilege patch.
-- Keep service_role defaults unchanged for trusted backend workflows.

alter default privileges for role postgres in schema public
  revoke execute on functions
  from public, anon, authenticated;

alter default privileges for role supabase_admin in schema public
  revoke execute on functions
  from public, anon, authenticated;
