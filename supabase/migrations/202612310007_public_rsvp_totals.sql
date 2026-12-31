create or replace function public.get_public_rsvp_totals()
returns table (event_slug text, confirmed_count bigint)
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select e.slug, count(r.id) filter (where r.is_attending)::bigint as confirmed_count
  from public.events as e
  left join public.rsvps as r on r.event_id = e.id
  where e.slug in ('casamento', 'cha-de-panela')
  group by e.slug
  order by e.slug;
$$;
revoke execute on function public.get_public_rsvp_totals() from public;
grant execute on function public.get_public_rsvp_totals() to anon, authenticated;
