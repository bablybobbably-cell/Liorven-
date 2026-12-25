-- REVIEW-ONLY DATABASE PATCH
-- Prepared from a read-only audit of LIORVEN's live guardian permissions.
-- This file is NOT an automatic migration and has NOT been executed.
-- Convert to a timestamped Supabase migration after review.
--
-- Every public wrapper below delegates to a private SECURITY DEFINER function
-- that checks auth.uid() and verifies the player/guardian relationship.
-- Grant execution only to authenticated users; never to anon.
--
-- guardian_links INSERT remains constrained by the existing
-- guardian_links_request_self RLS WITH CHECK policy:
-- guardian_user_id must equal auth.uid(), status must be pending, and all
-- permission/review fields must remain unset/false. No UPDATE or DELETE
-- table grant is added here.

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

-- Permit guardian-link request creation through the existing restrictive
-- INSERT RLS policy. This does not permit users to approve or edit links.
GRANT INSERT ON TABLE public.guardian_links
  TO authenticated;
