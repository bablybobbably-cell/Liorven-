-- REVIEW-ONLY DATABASE PATCH
-- Prepared from a read-only audit of LIORVEN's live guardian permissions.
-- This file is NOT an automatic migration and has NOT been executed.
-- Convert to a timestamped Supabase migration after review.
--
-- Public wrappers delegate to private SECURITY DEFINER functions that
-- authenticate the caller and verify the player/guardian relationship.
-- Grant execution only to authenticated users; never to anon.
--
-- guardian_links SELECT is required by the guardian consent screen.
-- Existing SELECT RLS limits rows to the player and guardian participants.
-- INSERT is limited by guardian_links_request_self: guardian_user_id must
-- equal auth.uid(), status must be pending, and permission/review fields
-- must remain false/unset. No UPDATE or DELETE grant is added.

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

-- The UI reads a participant's own guardian link and the request flow inserts
-- a pending link. Both operations remain protected by the existing RLS rules.
GRANT SELECT, INSERT ON TABLE public.guardian_links
  TO authenticated;
