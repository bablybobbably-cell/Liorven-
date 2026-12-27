-- LIORVEN prayer-time and hourly-dhikr push reminders
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
GRANT USAGE ON SCHEMA cron TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA cron TO postgres;

CREATE TABLE IF NOT EXISTS public.prayer_reminder_settings (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  city text NOT NULL DEFAULT 'Alexandria' CHECK (char_length(city) BETWEEN 2 AND 100),
  latitude double precision CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
  longitude double precision CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180),
  method smallint NOT NULL DEFAULT 5 CHECK (method IN (1,2,3,4,5,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,99)),
  timezone text NOT NULL DEFAULT 'Africa/Cairo' CHECK (char_length(timezone) BETWEEN 3 AND 80),
  prayer_enabled boolean NOT NULL DEFAULT false,
  dhikr_enabled boolean NOT NULL DEFAULT false,
  timings_date date,
  prayer_times jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(prayer_times)='object'),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.prayer_reminder_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS prayer_reminder_settings_self ON public.prayer_reminder_settings;
CREATE POLICY prayer_reminder_settings_self ON public.prayer_reminder_settings
FOR ALL TO authenticated
USING (user_id=(select auth.uid()))
WITH CHECK (user_id=(select auth.uid()));
REVOKE ALL ON public.prayer_reminder_settings FROM anon;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.prayer_reminder_settings TO authenticated;

CREATE TABLE IF NOT EXISTS public.prayer_reminder_events (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  event_key text NOT NULL CHECK (char_length(event_key) BETWEEN 5 AND 120),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(user_id,event_key)
);
ALTER TABLE public.prayer_reminder_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.prayer_reminder_events FROM anon,authenticated;
GRANT ALL ON public.prayer_reminder_events TO service_role;

-- A one-minute scheduler checks only users who explicitly enabled reminders.
SELECT cron.unschedule(jobid) FROM cron.job WHERE jobname='liorven-prayer-reminders';
SELECT cron.schedule(
  'liorven-prayer-reminders',
  '* * * * *',
  $job$
    SELECT net.http_post(
      url := 'https://fclcbmcwiljtlbrmmfei.supabase.co/functions/v1/liorven-prayer-reminders',
      headers := jsonb_build_object(
        'Content-Type','application/json',
        'x-liorven-hook-secret',
        (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name='liorven_push_hook_secret')
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 10000
    );
  $job$
);

-- Permit the service_role PostgREST role setting as well as legacy JWT role claims.
CREATE OR REPLACE FUNCTION public.liorven_push_runtime_config()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
declare
  v_private text;
  v_hook text;
begin
  if current_setting('request.jwt.claim.role', true) is distinct from 'service_role'
     and current_setting('role', true) is distinct from 'service_role' then
    raise exception 'forbidden';
  end if;
  select decrypted_secret into v_private from vault.decrypted_secrets where name = 'liorven_push_vapid_private_key';
  select decrypted_secret into v_hook from vault.decrypted_secrets where name = 'liorven_push_hook_secret';
  if v_private is null or v_hook is null then raise exception 'push configuration missing'; end if;
  return jsonb_build_object(
    'vapid_private_key',v_private,
    'hook_secret',v_hook,
    'vapid_public_key','BGstoBRO5scLwPu7YxkjdHI2mAw63oDqqDkLdFHfOE2zvDsLnghC-b28QMBveE9JqMixHV-FCITanoyZJ5nqqW8'
  );
end;
$function$;

REVOKE ALL ON FUNCTION public.liorven_push_runtime_config() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.liorven_push_runtime_config() TO service_role;

SELECT cron.unschedule(jobid) FROM cron.job WHERE jobname='liorven-prayer-reminder-events-cleanup';
SELECT cron.schedule(
  'liorven-prayer-reminder-events-cleanup',
  '15 3 * * *',
  $cleanup$ DELETE FROM public.prayer_reminder_events WHERE created_at < now() - interval '30 days'; $cleanup$
);

-- Extend the existing notification target constraint for opportunity, invitation,
-- and scheduled prayer/dhikr notifications without allowing mismatched targets.
ALTER TABLE public.notifications DROP CONSTRAINT IF EXISTS notifications_valid_type_and_target;
ALTER TABLE public.notifications ADD CONSTRAINT notifications_valid_type_and_target CHECK (
  (notification_type='new_message' AND message_id IS NOT NULL AND player_user_id IS NULL)
  OR
  (notification_type IN (
    'player_registration_status_changed',
    'player_opportunity_application_submitted',
    'player_opportunity_application_status'
  ) AND message_id IS NULL AND player_user_id IS NOT NULL)
  OR
  (notification_type IN (
    'player_opportunity_new_application',
    'liorven_invite_registration',
    'prayer_time_reminder',
    'hourly_dhikr_reminder'
  ) AND message_id IS NULL AND player_user_id IS NULL)
);
