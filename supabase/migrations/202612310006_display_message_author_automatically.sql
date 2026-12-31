drop function public.list_approved_messages();
alter table public.messages
  rename column public_name to display_name;
alter table public.messages
  rename column name_display_consented_at to display_name_set_at;

create function public.list_approved_messages()
returns table (body text, display_name text, gift_label text, created_at timestamptz)
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select
    m.body,
    coalesce(m.display_name, g.full_name, 'Convidado') as display_name,
    m.gift_label,
    m.created_at
  from public.messages as m
  left join public.guests as g on g.id = m.guest_id
  where m.status = 'approved'
  order by m.created_at desc
  limit 100;
$$;
revoke execute on function public.list_approved_messages() from public;
grant execute on function public.list_approved_messages() to anon, authenticated;

drop function public.submit_public_message(text, text, text, boolean);
create function public.submit_public_message(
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

  insert into public.messages (guest_id, body, gift_label, display_name, display_name_set_at, status)
  values (v_guest_id, btrim(p_body), nullif(btrim(p_gift_label), ''), btrim(p_full_name), clock_timestamp(), 'pending')
  returning id into v_message_id;

  return v_message_id;
end;
$$;
revoke execute on function public.submit_public_message(text, text, text) from public, anon, authenticated;
grant execute on function public.submit_public_message(text, text, text) to service_role;
