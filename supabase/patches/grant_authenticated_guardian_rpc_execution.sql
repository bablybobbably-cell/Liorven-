-- REVIEW-ONLY DATABASE PATCH
-- Prepared from a read-only audit of LIORVEN's live guardian permissions.
-- This file is NOT an automatic migration and has NOT been executed.
-- Convert to a timestamped Supabase migration after review.
--
-- These public SECURITY INVOKER wrappers delegate to private SECURITY DEFINER
-- functions. The private functions authenticate auth.uid() and enforce the
-- player/guardian relationship and per-permission checks. Grant only to
-- authenticated users; never to anon.
--
-- guardian_links already has authenticated SELECT permission and a restrictive
-- participant-only SELECT RLS policy. No table write grants are added here.

GRANT EXECUTE ON FUNCTION public.guardian_get_player_profile_summary(uuid)
  TO authenticated;

GRANT EXECUTE ON FUNCTION public.guardian_get_player_progress(uuid)
  TO authenticated;

GRANT EXECUTE ON FUNCTION public.guardian_update_player_registration_details(
  uuid,
  text,
  text,
  smallint,
  numeric,
  text
) TO authenticated;

GRANT EXECUTE ON FUNCTION public.respond_to_guardian_request(
  uuid,
  boolean,
  boolean,
  boolean,
  boolean
) TO authenticated;

GRANT EXECUTE ON FUNCTION public.set_adult_guardian_delegation(
  uuid,
  boolean,
  boolean,
  boolean,
  boolean
) TO authenticated;
