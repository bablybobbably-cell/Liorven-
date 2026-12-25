-- REVIEW-ONLY DATABASE PATCH
-- Prepared after a read-only audit of LIORVEN's live messaging permissions.
-- This file is NOT an automatic migration and has NOT been executed.
-- Convert to a timestamped Supabase migration with the Supabase CLI after review.
--
-- These four functions are SECURITY INVOKER and rely on the existing
-- conversation/message RLS policies. Grant execution only to authenticated;
-- do not grant to anon. Receipt timestamps need column-level UPDATE grants;
-- the existing recipient-only RLS policy continues to restrict which rows can change.

GRANT EXECUTE ON FUNCTION public.get_message_inbox()
  TO authenticated;

GRANT EXECUTE ON FUNCTION public.get_conversation_messages(
  uuid,
  timestamp with time zone,
  uuid,
  integer
) TO authenticated;

GRANT EXECUTE ON FUNCTION public.mark_conversation_messages_read(uuid)
  TO authenticated;

GRANT EXECUTE ON FUNCTION public.mark_conversation_messages_delivered(uuid)
  TO authenticated;

-- The message_receipts table intentionally has no table-wide UPDATE grant.
-- These are the only receipt fields the client-side read/delivery RPCs modify.
GRANT UPDATE (delivered_at, read_at)
  ON TABLE public.message_receipts
  TO authenticated;
