-- Public universal and per-account LIORVEN invitation links with private signup attribution.

CREATE TABLE IF NOT EXISTS public.liorven_invite_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  token text NOT NULL UNIQUE,
  is_platform_default boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_used_at timestamptz,
  CHECK ((is_platform_default AND owner_user_id IS NULL) OR (NOT is_platform_default AND owner_user_id IS NOT NULL))
);
CREATE UNIQUE INDEX IF NOT EXISTS liorven_invite_one_personal_link
  ON public.liorven_invite_links(owner_user_id) WHERE is_platform_default=false;
CREATE UNIQUE INDEX IF NOT EXISTS liorven_invite_one_global_link
  ON public.liorven_invite_links(is_platform_default) WHERE is_platform_default=true;

CREATE TABLE IF NOT EXISTS public.liorven_invite_attributions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invite_link_id uuid NOT NULL REFERENCES public.liorven_invite_links(id) ON DELETE CASCADE,
  referred_by_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  invited_user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS liorven_invite_attributions_referrer_idx
  ON public.liorven_invite_attributions(referred_by_user_id,created_at DESC);

ALTER TABLE public.liorven_invite_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.liorven_invite_attributions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS liorven_invite_links_owner_read ON public.liorven_invite_links;
CREATE POLICY liorven_invite_links_owner_read
ON public.liorven_invite_links FOR SELECT TO authenticated
USING (owner_user_id=(select auth.uid()) OR (is_platform_default AND private.is_platform_owner()));

DROP POLICY IF EXISTS liorven_invite_attributions_private_read ON public.liorven_invite_attributions;
CREATE POLICY liorven_invite_attributions_private_read
ON public.liorven_invite_attributions FOR SELECT TO authenticated
USING (referred_by_user_id=(select auth.uid()) OR invited_user_id=(select auth.uid()));

REVOKE ALL ON public.liorven_invite_links FROM anon,authenticated;
REVOKE ALL ON public.liorven_invite_attributions FROM anon,authenticated;
GRANT SELECT ON public.liorven_invite_links,public.liorven_invite_attributions TO authenticated;

CREATE OR REPLACE FUNCTION public.get_or_create_liorven_invite_link(p_platform_default boolean DEFAULT false)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog','public','auth'
AS $function$
DECLARE
  v_uid uuid:=auth.uid();
  v_token text;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'authentication_required' USING errcode='28000'; END IF;
  IF p_platform_default AND NOT private.is_platform_owner() THEN
    RAISE EXCEPTION 'platform_owner_required' USING errcode='42501';
  END IF;

  IF p_platform_default THEN
    SELECT token INTO v_token FROM public.liorven_invite_links WHERE is_platform_default=true AND is_active=true LIMIT 1;
    IF v_token IS NULL THEN
      v_token:=encode(gen_random_bytes(18),'hex');
      INSERT INTO public.liorven_invite_links(owner_user_id,created_by,token,is_platform_default)
      VALUES (NULL,v_uid,v_token,true);
    END IF;
  ELSE
    SELECT token INTO v_token FROM public.liorven_invite_links
    WHERE owner_user_id=v_uid AND is_platform_default=false AND is_active=true LIMIT 1;
    IF v_token IS NULL THEN
      v_token:=encode(gen_random_bytes(18),'hex');
      INSERT INTO public.liorven_invite_links(owner_user_id,created_by,token,is_platform_default)
      VALUES (v_uid,v_uid,v_token,false);
    END IF;
  END IF;
  RETURN v_token;
END;
$function$;

CREATE OR REPLACE FUNCTION public.record_liorven_invite_signup(p_token text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog','public','auth'
AS $function$
DECLARE
  v_uid uuid:=auth.uid();
  v_link public.liorven_invite_links%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'authentication_required' USING errcode='28000'; END IF;
  IF p_token IS NULL OR char_length(p_token)<20 OR char_length(p_token)>100 THEN RETURN false; END IF;

  SELECT * INTO v_link FROM public.liorven_invite_links
  WHERE token=p_token AND is_active=true;
  IF NOT FOUND OR v_link.owner_user_id=v_uid THEN RETURN false; END IF;

  INSERT INTO public.liorven_invite_attributions(invite_link_id,referred_by_user_id,invited_user_id)
  VALUES (v_link.id,v_link.owner_user_id,v_uid)
  ON CONFLICT (invited_user_id) DO NOTHING;

  UPDATE public.liorven_invite_links SET last_used_at=now() WHERE id=v_link.id;
  IF v_link.owner_user_id IS NOT NULL THEN
    INSERT INTO public.notifications(user_id,notification_type,notification_data)
    VALUES (v_link.owner_user_id,'liorven_invite_registration',
      jsonb_build_object('invited_user_id',v_uid,'created_at',now()));
  END IF;
  RETURN true;
END;
$function$;

REVOKE ALL ON FUNCTION public.get_or_create_liorven_invite_link(boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.get_or_create_liorven_invite_link(boolean) TO authenticated;
REVOKE ALL ON FUNCTION public.record_liorven_invite_signup(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.record_liorven_invite_signup(text) TO authenticated;
