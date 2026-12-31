alter table public.messages
  add column public_name text check (public_name is null or char_length(btrim(public_name)) between 3 and 120),
  add column name_display_consented_at timestamptz,
  add column gift_given boolean not null default false,
  add constraint messages_gift_given_requires_label check (not gift_given or gift_label is not null);

drop function public.list_approved_messages();
create function public.list_approved_messages()
returns table (body text, display_name text, gift_label text, created_at timestamptz)
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select
    m.body,
    coalesce(m.public_name, 'Convidado') as display_name,
    case when m.gift_given then m.gift_label else null end as gift_label,
    m.created_at
  from public.messages as m
  where m.status = 'approved'
  order by m.created_at desc
  limit 100;
$$;
revoke execute on function public.list_approved_messages() from public;
grant execute on function public.list_approved_messages() to anon, authenticated;

drop function public.submit_public_message(text, text, text);
create function public.submit_public_message(
  p_full_name text,
  p_body text,
  p_gift_label text default null,
  p_show_name boolean default false,
  p_gift_given boolean default false
) returns uuid
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_guest_id uuid;
  v_message_id uuid;
  v_public_name text;
  v_gift_given boolean := coalesce(p_gift_given, false);
begin
  if p_full_name is null or char_length(btrim(p_full_name)) not between 3 and 120
     or p_body is null or char_length(btrim(p_body)) not between 5 and 700
     or (p_gift_label is not null and char_length(btrim(p_gift_label)) not between 1 and 120)
     or (v_gift_given and nullif(btrim(p_gift_label), '') is null) then
    raise exception 'invalid_message';
  end if;

  v_public_name := case when coalesce(p_show_name, false) then btrim(p_full_name) else null end;

  insert into public.guests (full_name)
  values (btrim(p_full_name))
  returning id into v_guest_id;

  insert into public.messages (guest_id, body, gift_label, public_name, name_display_consented_at, gift_given, status)
  values (
    v_guest_id,
    btrim(p_body),
    nullif(btrim(p_gift_label), ''),
    v_public_name,
    case when v_public_name is not null then clock_timestamp() else null end,
    v_gift_given,
    'pending'
  )
  returning id into v_message_id;

  return v_message_id;
end;
$$;
revoke execute on function public.submit_public_message(text, text, text, boolean, boolean) from public, anon, authenticated;
grant execute on function public.submit_public_message(text, text, text, boolean, boolean) to service_role;
