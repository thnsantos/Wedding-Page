revoke execute on function public.reserve_gift(uuid, uuid, integer) from public;
revoke execute on function public.reserve_gift(uuid, uuid, integer) from anon, authenticated;
grant execute on function public.reserve_gift(uuid, uuid, integer) to service_role;
