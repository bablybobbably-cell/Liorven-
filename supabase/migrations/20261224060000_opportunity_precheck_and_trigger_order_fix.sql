-- LIORVEN: correct publication-gate insert ordering and add transparent, deterministic pre-screen flags.
-- This is NOT an AI model. It is a no-cost rules-based pre-check; every request still requires human approval.
begin;

alter table private.club_opportunity_moderation
  add column if not exists screening_status text not null default 'not_screened'
    check (screening_status in ('clear','review_required','not_screened')),
  add column if not exists screening_flags jsonb not null default '[]'::jsonb,
  add column if not exists screened_at timestamptz;

create or replace function private.screen_club_opportunity_text(
  p_title text, p_description text, p_position text, p_criteria jsonb
) returns jsonb
language plpgsql
immutable
set search_path to 'pg_catalog'
as $function$
declare
  v_text text := concat_ws(' ',p_title,p_description,p_position,coalesce(p_criteria,'{}'::jsonb)::text);
  v_flags jsonb := '[]'::jsonb;
begin
  if v_text ~* '[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}' then
    v_flags := v_flags || jsonb_build_array('email_contact');
  end if;
  if v_text ~* '(https?://|www\\.)' then
    v_flags := v_flags || jsonb_build_array('external_link');
  end if;
  if v_text ~* '(واتساب|whats[[:space:]]?app|رقم الهاتف|رقم التليفون|اتصل بنا|تواصل معي|contact me|phone number)' then
    v_flags := v_flags || jsonb_build_array('direct_contact_request');
  end if;
  if v_text ~* '(رسوم الاختبار|رسوم التسجيل|مقابل مادي|ادفع|الدفع|اشتراك مالي|trial fee|registration fee|payment required)' then
    v_flags := v_flags || jsonb_build_array('fee_or_payment_language');
  end if;
  return v_flags;
end;
$function$;
revoke all on function private.screen_club_opportunity_text(text,text,text,jsonb) from public,anon,authenticated;

create or replace function private.gate_club_opportunity_publication()
returns trigger
language plpgsql
security definer
set search_path to 'pg_catalog','public','private'
as $function$
begin
  if new.status='published'
     and coalesce(current_setting('liorven.opportunity_moderation_bypass',true),'') <> 'approved' then
    new.status := 'draft';
    new.published_at := null;
    perform set_config('liorven.opportunity_moderation_pending','yes',true);
  end if;
  return new;
end;
$function$;

create or replace function private.queue_club_opportunity_moderation()
returns trigger
language plpgsql
security definer
set search_path to 'pg_catalog','public','private'
as $function$
declare
  v_flags jsonb;
begin
  if coalesce(current_setting('liorven.opportunity_moderation_pending',true),'') = 'yes' then
    v_flags := private.screen_club_opportunity_text(new.title,new.description,new.playing_position,new.criteria);
    insert into private.club_opportunity_moderation(
      opportunity_id,review_status,moderation_reason,reviewed_by,reviewed_at,
      appeal_reason,appealed_by,appealed_at,updated_at,
      screening_status,screening_flags,screened_at
    ) values (
      new.id,'pending',null,null,null,null,null,null,now(),
      case when jsonb_array_length(v_flags)>0 then 'review_required' else 'clear' end,
      v_flags,now()
    )
    on conflict (opportunity_id) do update
      set review_status='pending',moderation_reason=null,reviewed_by=null,reviewed_at=null,
          appeal_reason=null,appealed_by=null,appealed_at=null,updated_at=now(),
          screening_status=excluded.screening_status,
          screening_flags=excluded.screening_flags,screened_at=excluded.screened_at;
    perform set_config('liorven.opportunity_moderation_pending','no',true);
  end if;
  return new;
end;
$function$;

drop trigger if exists gate_club_opportunity_publication on public.club_opportunities;
create trigger gate_club_opportunity_publication
before insert or update of status,published_at on public.club_opportunities
for each row execute function private.gate_club_opportunity_publication();

drop trigger if exists queue_club_opportunity_moderation on public.club_opportunities;
create trigger queue_club_opportunity_moderation
after insert or update of status,published_at on public.club_opportunities
for each row execute function private.queue_club_opportunity_moderation();

drop function if exists public.list_club_opportunity_moderation_queue();
create function public.list_club_opportunity_moderation_queue()
returns table(
  opportunity_id uuid,
  organization_id uuid,
  organization_name text,
  title text,
  description text,
  playing_position text,
  min_birth_date date,
  max_birth_date date,
  country_code text,
  preferred_foot text,
  criteria jsonb,
  review_status text,
  moderation_reason text,
  appeal_reason text,
  created_at timestamptz,
  updated_at timestamptz,
  screening_status text,
  screening_flags jsonb,
  screened_at timestamptz
)
language plpgsql
stable
security definer
set search_path to 'pg_catalog','public','private'
as $function$
begin
  if auth.uid() is null or not private.is_platform_owner() then
    raise exception 'platform_owner_required' using errcode='42501';
  end if;
  return query
  select o.id,o.organization_id,org.name,o.title,o.description,o.playing_position,
    o.min_birth_date,o.max_birth_date,o.country_code,o.preferred_foot,o.criteria,
    m.review_status,m.moderation_reason,m.appeal_reason,o.created_at,m.updated_at,
    m.screening_status,m.screening_flags,m.screened_at
  from private.club_opportunity_moderation m
  join public.club_opportunities o on o.id=m.opportunity_id
  join public.organizations org on org.id=o.organization_id
  where m.review_status in ('pending','appeal_pending')
  order by case when m.review_status='appeal_pending' then 0 else 1 end,m.updated_at asc
  limit 300;
end;
$function$;

revoke all on function public.list_club_opportunity_moderation_queue() from public,anon,authenticated;
grant execute on function public.list_club_opportunity_moderation_queue() to authenticated;

commit;
