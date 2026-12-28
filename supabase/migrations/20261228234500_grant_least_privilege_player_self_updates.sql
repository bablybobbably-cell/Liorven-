-- Restore only the self-service column updates used by the player UI.
-- Keep table-wide UPDATE revoked: RLS policies still scope each row to auth.uid(),
-- while column grants prevent clients from changing review/verification fields.

grant update (profile_visibility, avatar_path, updated_at)
  on table public.profiles
  to authenticated;

grant update (registration_status)
  on table public.player_records
  to authenticated;

-- The existing RLS policies and database triggers remain the enforcement layer:
-- profiles_update_self limits profile updates to the account owner;
-- player_records_update_self limits updates to incomplete/rejected own records;
-- guard_player_registration_transition enforces email, phone, and document checks
-- before the registration can move to submitted.
