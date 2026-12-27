-- Do not attribute a referral to an established account that merely opens a link later.
CREATE OR REPLACE FUNCTION public.record_liorven_invite_signup(p_token text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog','public','auth'
AS $function$
DECLARE
  v_uid uuid:=auth.uid();
  v_link public.liorven_invite_links%ROWTYPE;
  v_created_at timestamptz;
  v_attribution_id uuid;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'authentication_required' USING errcode='28000'; END IF;
  IF p_token IS NULL OR char_length(p_token)<20 OR char_length(p_token)>100 THEN RETURN false; END IF;

  SELECT created_at INTO v_created_at FROM auth.users WHERE id=v_uid;
  IF v_created_at IS NULL OR v_created_at < now()-interval '7 days' THEN RETURN false; END IF;

  SELECT * INTO v_link FROM public.liorven_invite_links
  WHERE token=p_token AND is_active=true;
  IF NOT FOUND OR v_link.owner_user_id=v_uid THEN RETURN false; END IF;

  INSERT INTO public.liorven_invite_attributions(invite_link_id,referred_by_user_id,invited_user_id)
  VALUES (v_link.id,v_link.owner_user_id,v_uid)
  ON CONFLICT (invited_user_id) DO NOTHING
  RETURNING id INTO v_attribution_id;

  IF v_attribution_id IS NULL THEN RETURN false; END IF;

  UPDATE public.liorven_invite_links SET last_used_at=now() WHERE id=v_link.id;
  IF v_link.owner_user_id IS NOT NULL THEN
    INSERT INTO public.notifications(user_id,notification_type,notification_data)
    VALUES (v_link.owner_user_id,'liorven_invite_registration',
      jsonb_build_object('invited_user_id',v_uid,'created_at',now()));
  END IF;
  RETURN true;
END;
$function$;
REVOKE ALL ON FUNCTION public.record_liorven_invite_signup(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.record_liorven_invite_signup(text) TO authenticated;
