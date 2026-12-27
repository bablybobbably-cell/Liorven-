-- Allow the platform owner to see aggregate attribution rows for the public platform invite link.
DROP POLICY IF EXISTS liorven_invite_attributions_private_read ON public.liorven_invite_attributions;
CREATE POLICY liorven_invite_attributions_private_read
ON public.liorven_invite_attributions FOR SELECT TO authenticated
USING (
  referred_by_user_id=(select auth.uid())
  OR invited_user_id=(select auth.uid())
  OR EXISTS (
    SELECT 1 FROM public.liorven_invite_links l
    WHERE l.id=invite_link_id AND l.is_platform_default=true
      AND private.is_platform_owner()
  )
);
