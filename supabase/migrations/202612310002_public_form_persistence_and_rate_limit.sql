create schema if not exists app_private;
revoke all on schema app_private from public, anon, authenticated;
grant usage on schema app_private to service_role;

create table app_private.public_form_rate_limits (
  bucket text primary key,
  request_count integer not null,
  window_started_at timestamptz not null
);
revoke all on app_private.public_form_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on app_private.public_form_rate_limits to service_role;

create or replace function public.consume_public_form_rate_limit(
  p_bucket text,
  p_limit integer,
  p_window_seconds integer
) returns boolean
language plpgsql
security definer
set search_path = pg_catalog, app_private
as $$
declare
  v_count integer;
  v_now timestamptz := clock_timestamp();
begin
  if p_bucket is null or length(p_bucket) > 128
     or p_limit < 1 or p_limit > 100
     or p_window_seconds < 1 or p_window_seconds > 86400 then
    raise exception 'invalid_rate_limit_arguments';
  end if;

  insert into app_private.public_form_rate_limits as current_limit (bucket, request_count, window_started_at)
  values (p_bucket, 1, v_now)
  on conflict (bucket) do update
  set request_count = case
        when current_limit.window_started_at <= v_now - make_interval(secs => p_window_seconds) then 1
        else current_limit.request_count + 1
      end,
      window_started_at = case
        when current_limit.window_started_at <= v_now - make_interval(secs => p_window_seconds) then v_now
        else current_limit.window_started_at
      end
  returning request_count into v_count;

  if random() < 0.01 then
    delete from app_private.public_form_rate_limits
    where window_started_at < v_now - interval '1 day';
  end if;

  return v_count <= p_limit;
end;
$$;
revoke execute on function public.consume_public_form_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_public_form_rate_limit(text, integer, integer) to service_role;

alter table public.messages add column gift_label text;

insert into public.events (slug, title, starts_at)
values
  ('casamento', 'Casamento', '2027-08-08T16:30:00-03:00'::timestamptz),
  ('cha-de-panela', 'Chá de Panela', null)
on conflict (slug) do nothing;

create or replace function public.submit_public_rsvp(
  p_full_name text,
  p_wedding boolean,
  p_kitchen_tea boolean,
  p_is_public boolean
) returns integer
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_guest_id uuid;
  v_event_id uuid;
  v_saved integer := 0;
  v_slug text;
begin
  if p_full_name is null or char_length(btrim(p_full_name)) not between 3 and 120
     or (not p_wedding and not p_kitchen_tea) then
    raise exception 'invalid_rsvp';
  end if;

  insert into public.guests (full_name)
  values (btrim(p_full_name))
  returning id into v_guest_id;

  foreach v_slug in array array_remove(array[
    case when p_wedding then 'casamento' else null end,
    case when p_kitchen_tea then 'cha-de-panela' else null end
  ]::text[], null) loop
    select id into v_event_id from public.events where slug = v_slug;
    if v_event_id is null then
      raise exception 'event_not_configured';
    end if;
    insert into public.rsvps (guest_id, event_id, is_attending, is_public, consented_at)
    values (v_guest_id, v_event_id, true, coalesce(p_is_public, false), clock_timestamp());
    v_saved := v_saved + 1;
    v_event_id := null;
  end loop;

  return v_saved;
end;
$$;
revoke execute on function public.submit_public_rsvp(text, boolean, boolean, boolean) from public, anon, authenticated;
grant execute on function public.submit_public_rsvp(text, boolean, boolean, boolean) to service_role;

create or replace function public.submit_public_message(
  p_full_name text,
  p_body text,
  p_gift_label text default null
) returns uuid
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_guest_id uuid;
  v_message_id uuid;
begin
  if p_full_name is null or char_length(btrim(p_full_name)) not between 3 and 120
     or p_body is null or char_length(btrim(p_body)) not between 5 and 700
     or (p_gift_label is not null and char_length(btrim(p_gift_label)) not between 1 and 120) then
    raise exception 'invalid_message';
  end if;

  insert into public.guests (full_name)
  values (btrim(p_full_name))
  returning id into v_guest_id;

  insert into public.messages (guest_id, body, gift_label, status)
  values (v_guest_id, btrim(p_body), nullif(btrim(p_gift_label), ''), 'pending')
  returning id into v_message_id;

  return v_message_id;
end;
$$;
revoke execute on function public.submit_public_message(text, text, text) from public, anon, authenticated;
grant execute on function public.submit_public_message(text, text, text) to service_role;
