-- LIORVEN PLAYER OPPORTUNITIES
-- Opportunities posted by clubs/academies and player applications with private status notifications.

CREATE TABLE IF NOT EXISTS public.player_opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  opportunity_type text NOT NULL CHECK (opportunity_type IN ('club_join','academy_join','trial','player_search')),
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 5 AND 160),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 5000),
  city text,
  min_age smallint CHECK (min_age IS NULL OR min_age BETWEEN 5 AND 60),
  max_age smallint CHECK (max_age IS NULL OR max_age BETWEEN 5 AND 60),
  positions text[] NOT NULL DEFAULT '{}',
  required_level text,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','paused','closed','rejected')),
  published_at timestamptz,
  closes_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (min_age IS NULL OR max_age IS NULL OR min_age <= max_age)
);

CREATE TABLE IF NOT EXISTS public.player_opportunity_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id uuid NOT NULL REFERENCES public.player_opportunities(id) ON DELETE CASCADE,
  player_id uuid NOT NULL REFERENCES public.players(id) ON DELETE CASCADE,
  player_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message text NOT NULL DEFAULT '' CHECK (char_length(message) <= 1500),
  status text NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted','under_review','shortlisted','contacted','accepted','rejected','withdrawn')),
  reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  review_note text CHECK (review_note IS NULL OR char_length(review_note) <= 1000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (opportunity_id, player_id)
);

CREATE INDEX IF NOT EXISTS player_opportunities_public_idx
  ON public.player_opportunities(status, closes_at, created_at DESC);
CREATE INDEX IF NOT EXISTS player_opportunities_org_idx
  ON public.player_opportunities(organization_id, created_at DESC);
CREATE INDEX IF NOT EXISTS player_opportunity_applications_player_idx
  ON public.player_opportunity_applications(player_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS player_opportunity_applications_opportunity_idx
  ON public.player_opportunity_applications(opportunity_id, status, created_at DESC);

ALTER TABLE public.player_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_opportunity_applications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS player_opportunities_published_read ON public.player_opportunities;
CREATE POLICY player_opportunities_published_read
ON public.player_opportunities FOR SELECT TO authenticated
USING (
  (status = 'published' AND (closes_at IS NULL OR closes_at >= now()))
  OR private.has_organization_access(organization_id, false)
);

DROP POLICY IF EXISTS player_opportunities_org_insert ON public.player_opportunities;
CREATE POLICY player_opportunities_org_insert
ON public.player_opportunities FOR INSERT TO authenticated
WITH CHECK (private.has_organization_access(organization_id, true) AND created_by = (select auth.uid()));

DROP POLICY IF EXISTS player_opportunities_org_update ON public.player_opportunities;
CREATE POLICY player_opportunities_org_update
ON public.player_opportunities FOR UPDATE TO authenticated
USING (private.has_organization_access(organization_id, true))
WITH CHECK (private.has_organization_access(organization_id, true));

DROP POLICY IF EXISTS player_opportunity_applications_player_read ON public.player_opportunity_applications;
CREATE POLICY player_opportunity_applications_player_read
ON public.player_opportunity_applications FOR SELECT TO authenticated
USING (player_user_id = (select auth.uid()));

DROP POLICY IF EXISTS player_opportunity_applications_org_read ON public.player_opportunity_applications;
CREATE POLICY player_opportunity_applications_org_read
ON public.player_opportunity_applications FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.player_opportunities o
    WHERE o.id = opportunity_id
      AND private.has_organization_access(o.organization_id, true)
  )
);

REVOKE ALL ON public.player_opportunities FROM anon;
REVOKE ALL ON public.player_opportunity_applications FROM anon;
GRANT SELECT, INSERT, UPDATE ON public.player_opportunities TO authenticated;
GRANT SELECT ON public.player_opportunity_applications TO authenticated;

CREATE OR REPLACE FUNCTION public.submit_player_opportunity_application(
  p_opportunity_id uuid,
  p_player_id uuid,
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
  v_age integer;
  v_application_id uuid;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'authentication_required' USING errcode='28000';
  END IF;
  IF p_message IS NOT NULL AND char_length(p_message)>1500 THEN
    RAISE EXCEPTION 'message_too_long' USING errcode='22023';
  END IF;

  SELECT * INTO v_op FROM public.player_opportunities
  WHERE id=p_opportunity_id AND status='published'
    AND (closes_at IS NULL OR closes_at >= now());
  IF NOT FOUND THEN RAISE EXCEPTION 'opportunity_not_available' USING errcode='P0002'; END IF;

  SELECT * INTO v_player FROM public.players
  WHERE id=p_player_id AND user_id=v_uid AND status='active';
  IF NOT FOUND THEN RAISE EXCEPTION 'player_profile_not_owned_or_inactive' USING errcode='42501'; END IF;

  IF v_player.birth_date IS NULL THEN
    RAISE EXCEPTION 'player_birth_date_required' USING errcode='22023';
  END IF;
  v_age := date_part('year', age(current_date, v_player.birth_date))::integer;
  IF (v_op.min_age IS NOT NULL AND v_age < v_op.min_age)
     OR (v_op.max_age IS NOT NULL AND v_age > v_op.max_age) THEN
    RAISE EXCEPTION 'player_age_outside_opportunity_range' USING errcode='22023';
  END IF;

  IF cardinality(v_op.positions)>0
     AND coalesce(v_player.primary_position,'') <> ALL(v_op.positions)
     AND coalesce(v_player.secondary_position,'') <> ALL(v_op.positions) THEN
    RAISE EXCEPTION 'player_position_not_matching' USING errcode='22023';
  END IF;

  INSERT INTO public.player_opportunity_applications
    (opportunity_id,player_id,player_user_id,message)
  VALUES (p_opportunity_id,p_player_id,v_uid,coalesce(p_message,''))
  RETURNING id INTO v_application_id;

  INSERT INTO public.notifications(user_id,player_user_id,notification_type,notification_data)
  VALUES (
    v_uid,v_uid,'player_opportunity_application_submitted',
    jsonb_build_object('application_id',v_application_id,'opportunity_id',p_opportunity_id,'title',v_op.title)
  );
  RETURN v_application_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.review_player_opportunity_application(
  p_application_id uuid,
  p_status text,
  p_review_note text DEFAULT NULL
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog','public','auth'
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_app public.player_opportunity_applications%ROWTYPE;
  v_op public.player_opportunities%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'authentication_required' USING errcode='28000'; END IF;
  IF p_status NOT IN ('under_review','shortlisted','contacted','accepted','rejected') THEN
    RAISE EXCEPTION 'invalid_application_status' USING errcode='22023';
  END IF;
  IF p_review_note IS NOT NULL AND char_length(p_review_note)>1000 THEN
    RAISE EXCEPTION 'review_note_too_long' USING errcode='22023';
  END IF;

  SELECT * INTO v_app FROM public.player_opportunity_applications WHERE id=p_application_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'application_not_found' USING errcode='P0002'; END IF;
  SELECT * INTO v_op FROM public.player_opportunities WHERE id=v_app.opportunity_id;
  IF NOT private.has_organization_access(v_op.organization_id,true) THEN
    RAISE EXCEPTION 'organization_admin_required' USING errcode='42501';
  END IF;

  UPDATE public.player_opportunity_applications
  SET status=p_status, review_note=p_review_note, reviewed_by=v_uid,
      reviewed_at=now(), updated_at=now()
  WHERE id=p_application_id;

  INSERT INTO public.notifications(user_id,player_user_id,notification_type,notification_data)
  VALUES (
    v_app.player_user_id,v_app.player_user_id,'player_opportunity_application_status',
    jsonb_build_object('application_id',p_application_id,'opportunity_id',v_app.opportunity_id,
      'status',p_status,'review_note',p_review_note,'title',v_op.title)
  );
  RETURN true;
END;
$function$;

REVOKE ALL ON FUNCTION public.submit_player_opportunity_application(uuid,uuid,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_player_opportunity_application(uuid,uuid,text) TO authenticated;
REVOKE ALL ON FUNCTION public.review_player_opportunity_application(uuid,text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_player_opportunity_application(uuid,text,text) TO authenticated;
