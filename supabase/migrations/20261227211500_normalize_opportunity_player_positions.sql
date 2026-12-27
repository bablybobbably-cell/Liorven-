-- Match stored football position codes and their Arabic labels consistently.
CREATE OR REPLACE FUNCTION private.football_position_label(p_position text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path TO 'pg_catalog'
AS $function$
  SELECT CASE lower(btrim(coalesce(p_position,'')))
    WHEN 'goalkeeper' THEN 'حارس مرمى'
    WHEN 'right_back' THEN 'ظهير أيمن'
    WHEN 'left_back' THEN 'ظهير أيسر'
    WHEN 'center_back' THEN 'قلب دفاع'
    WHEN 'defensive_midfielder' THEN 'وسط دفاعي'
    WHEN 'central_midfielder' THEN 'وسط ملعب'
    WHEN 'attacking_midfielder' THEN 'وسط هجومي'
    WHEN 'right_winger' THEN 'جناح أيمن'
    WHEN 'left_winger' THEN 'جناح أيسر'
    WHEN 'forward' THEN 'مهاجم'
    WHEN 'striker' THEN 'مهاجم'
    ELSE NULL
  END;
$function$;
REVOKE ALL ON FUNCTION private.football_position_label(text) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.submit_player_opportunity_application(
  p_opportunity_id uuid,
  p_player_id uuid DEFAULT NULL,
  p_message text DEFAULT ''
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog','public','auth'
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_op public.player_opportunities%ROWTYPE;
  v_player public.players%ROWTYPE;
  v_record public.player_records%ROWTYPE;
  v_age integer;
  v_application_id uuid;
  v_birth_date date;
  v_position text;
  v_name text;
  v_nationality text;
  v_player_id uuid;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'authentication_required' USING errcode='28000'; END IF;
  IF p_message IS NOT NULL AND char_length(p_message)>1500 THEN RAISE EXCEPTION 'message_too_long' USING errcode='22023'; END IF;

  SELECT * INTO v_op FROM public.player_opportunities
  WHERE id=p_opportunity_id AND status='published' AND (closes_at IS NULL OR closes_at >= now());
  IF NOT FOUND THEN RAISE EXCEPTION 'opportunity_not_available' USING errcode='P0002'; END IF;

  IF p_player_id IS NOT NULL THEN
    SELECT * INTO v_player FROM public.players
    WHERE id=p_player_id AND user_id=v_uid AND status='active';
    IF FOUND THEN
      v_player_id := v_player.id;
      v_birth_date := v_player.birth_date;
      v_position := concat_ws(' / ',
        nullif(v_player.primary_position,''),private.football_position_label(v_player.primary_position),
        nullif(v_player.secondary_position,''),private.football_position_label(v_player.secondary_position));
      v_name := v_player.full_name;
      v_nationality := v_player.nationality;
    END IF;
  END IF;

  IF v_birth_date IS NULL THEN
    SELECT * INTO v_record FROM public.player_records
    WHERE user_id=v_uid AND registration_status='approved' AND verified_at IS NOT NULL;
    IF NOT FOUND THEN RAISE EXCEPTION 'verified_player_profile_required' USING errcode='42501'; END IF;
    v_birth_date := v_record.date_of_birth;
    v_position := concat_ws(' ',v_record.playing_position,private.football_position_label(v_record.playing_position));
    v_nationality := v_record.nationality;
    SELECT display_name INTO v_name FROM public.profiles WHERE id=v_uid;
    v_name := coalesce(v_name,'لاعب LIORVEN');
  END IF;

  IF v_birth_date IS NULL THEN RAISE EXCEPTION 'player_birth_date_required' USING errcode='22023'; END IF;
  v_age := date_part('year', age(current_date, v_birth_date))::integer;
  IF (v_op.min_age IS NOT NULL AND v_age < v_op.min_age) OR (v_op.max_age IS NOT NULL AND v_age > v_op.max_age) THEN
    RAISE EXCEPTION 'player_age_outside_opportunity_range' USING errcode='22023';
  END IF;

  IF cardinality(v_op.positions)>0 AND NOT EXISTS (
    SELECT 1 FROM unnest(v_op.positions) wanted
    WHERE position(lower(wanted) in lower(coalesce(v_position,''))) > 0
  ) THEN RAISE EXCEPTION 'player_position_not_matching' USING errcode='22023'; END IF;

  INSERT INTO public.player_opportunity_applications
    (opportunity_id,player_id,player_user_id,message,player_name_snapshot,player_age_snapshot,player_position_snapshot,player_nationality_snapshot)
  VALUES (p_opportunity_id,v_player_id,v_uid,coalesce(p_message,''),coalesce(v_name,'لاعب LIORVEN'),v_age,v_position,v_nationality)
  RETURNING id INTO v_application_id;

  INSERT INTO public.notifications(user_id,player_user_id,notification_type,notification_data)
  VALUES (v_uid,v_uid,'player_opportunity_application_submitted',
    jsonb_build_object('application_id',v_application_id,'opportunity_id',p_opportunity_id,'title',v_op.title));

  IF v_op.created_by <> v_uid THEN
    INSERT INTO public.notifications(user_id,notification_type,notification_data)
    VALUES (v_op.created_by,'player_opportunity_new_application',
      jsonb_build_object('application_id',v_application_id,'opportunity_id',p_opportunity_id,'title',v_op.title,'player_name',coalesce(v_name,'لاعب LIORVEN')));
  END IF;
  RETURN v_application_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.submit_player_opportunity_application(uuid,uuid,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_player_opportunity_application(uuid,uuid,text) TO authenticated;
