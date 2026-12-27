-- LIORVEN FOOTBALL NUTRITION
-- Educational library plus private, self-managed nutrition notes.
CREATE TABLE IF NOT EXISTS public.nutrition_resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_key text NOT NULL CHECK (category_key IN (
    'food_encyclopedia','player_kitchen','training_meals','match_nutrition',
    'hydration','youth_nutrition','mistakes_habits','products_supplements',
    'comprehension_tests','personal_nutrition'
  )),
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 3 AND 180),
  summary text NOT NULL DEFAULT '' CHECK (char_length(summary) <= 700),
  body text NOT NULL DEFAULT '' CHECK (char_length(body) <= 30000),
  translations jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(translations)='object'),
  content_type text NOT NULL DEFAULT 'article' CHECK (content_type IN ('article','video','recipe','meal_plan','quiz')),
  media_url text CHECK (media_url IS NULL OR media_url ~ '^https://'),
  duration_minutes integer CHECK (duration_minutes IS NULL OR duration_minutes BETWEEN 1 AND 240),
  is_free boolean NOT NULL DEFAULT true,
  price_mix integer CHECK (price_mix IS NULL OR price_mix >= 0),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
  created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS nutrition_resources_public_idx
  ON public.nutrition_resources(status, category_key, created_at DESC);
ALTER TABLE public.nutrition_resources ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS nutrition_resources_read ON public.nutrition_resources;
CREATE POLICY nutrition_resources_read ON public.nutrition_resources
FOR SELECT TO authenticated
USING (
  status = 'published'
  OR EXISTS (
    SELECT 1 FROM public.organization_members m
    WHERE m.user_id = (select auth.uid())
      AND m.role = 'platform_owner'
      AND m.status = 'active'
  )
);
DROP POLICY IF EXISTS nutrition_resources_owner_insert ON public.nutrition_resources;
CREATE POLICY nutrition_resources_owner_insert ON public.nutrition_resources
FOR INSERT TO authenticated
WITH CHECK (
  created_by = (select auth.uid())
  AND EXISTS (
    SELECT 1 FROM public.organization_members m
    WHERE m.user_id = (select auth.uid())
      AND m.role = 'platform_owner'
      AND m.status = 'active'
  )
);
DROP POLICY IF EXISTS nutrition_resources_owner_update ON public.nutrition_resources;
CREATE POLICY nutrition_resources_owner_update ON public.nutrition_resources
FOR UPDATE TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.organization_members m
  WHERE m.user_id = (select auth.uid())
    AND m.role = 'platform_owner' AND m.status = 'active'
))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.organization_members m
  WHERE m.user_id = (select auth.uid())
    AND m.role = 'platform_owner' AND m.status = 'active'
));
DROP POLICY IF EXISTS nutrition_resources_owner_delete ON public.nutrition_resources;
CREATE POLICY nutrition_resources_owner_delete ON public.nutrition_resources
FOR DELETE TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.organization_members m
  WHERE m.user_id = (select auth.uid())
    AND m.role = 'platform_owner' AND m.status = 'active'
));
REVOKE ALL ON public.nutrition_resources FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.nutrition_resources TO authenticated;

-- Private file: only approved adult players can access their own record. Minors stay blocked until explicit guardian-consent workflow exists.
CREATE TABLE IF NOT EXISTS public.player_nutrition_private_profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  goals text NOT NULL DEFAULT '' CHECK (char_length(goals) <= 2000),
  food_preferences text NOT NULL DEFAULT '' CHECK (char_length(food_preferences) <= 2000),
  allergy_notes text NOT NULL DEFAULT '' CHECK (char_length(allergy_notes) <= 2000),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.player_nutrition_private_profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS player_nutrition_private_self ON public.player_nutrition_private_profiles;
DROP POLICY IF EXISTS player_nutrition_private_adult_player_only ON public.player_nutrition_private_profiles;
CREATE POLICY player_nutrition_private_adult_player_only ON public.player_nutrition_private_profiles
FOR ALL TO authenticated
USING (
  user_id = (select auth.uid())
  AND EXISTS (
    SELECT 1 FROM public.player_records pr
    WHERE pr.user_id = (select auth.uid())
      AND pr.registration_status = 'approved'
      AND pr.date_of_birth <= (current_date - interval '18 years')::date
  )
)
WITH CHECK (
  user_id = (select auth.uid())
  AND EXISTS (
    SELECT 1 FROM public.player_records pr
    WHERE pr.user_id = (select auth.uid())
      AND pr.registration_status = 'approved'
      AND pr.date_of_birth <= (current_date - interval '18 years')::date
  )
);
REVOKE ALL ON public.player_nutrition_private_profiles FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.player_nutrition_private_profiles TO authenticated;
