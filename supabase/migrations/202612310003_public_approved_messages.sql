create or replace function public.list_approved_messages()
returns table (body text, gift_label text, created_at timestamptz)
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select m.body, m.gift_label, m.created_at
  from public.messages as m
  where m.status = 'approved'
  order by m.created_at desc
  limit 100;
$$;

revoke execute on function public.list_approved_messages() from public;
grant execute on function public.list_approved_messages() to anon, authenticated;
