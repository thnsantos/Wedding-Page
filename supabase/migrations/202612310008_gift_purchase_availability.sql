alter table public.gifts add column slug text;
alter table public.gifts add constraint gifts_slug_key unique (slug);

insert into public.gifts (slug, name, desired_quantity)
select gift.slug, gift.name, 1
from (values
  ('jogo-de-panelas-antiaderentes', 'Jogo de Panelas Antiaderentes'),
  ('panela-de-pressao-de-4-5-litros', 'Panela de pressão de 4,5 litros'),
  ('jogo-de-frigideiras', 'Jogo de frigideiras'),
  ('leiteira', 'Leiteira'),
  ('cuscuzeira', 'Cuscuzeira'),
  ('faqueiro-de-48-pecas', 'Faqueiro de 48 peças'),
  ('jogo-de-facas-de-cozinha', 'Jogo de facas de cozinha'),
  ('jogo-de-utensilios-de-silicone', 'Jogo de utensílios de silicone'),
  ('jogo-de-colheres-de-madeira', 'Jogo de colheres de madeira'),
  ('pegador-de-alimentos', 'Pegador de alimentos'),
  ('espremedor-de-alho', 'Espremedor de alho'),
  ('espremedor-de-limao', 'Espremedor de limão'),
  ('ralador-multifuncional', 'Ralador multifuncional'),
  ('descascador-de-legumes', 'Descascador de legumes'),
  ('tesoura-de-cozinha', 'Tesoura de cozinha'),
  ('abridor-de-latas-e-garrafas', 'Abridor de latas e garrafas'),
  ('aparelho-de-jantar-de-30-pecas', 'Aparelho de jantar de 30 peças'),
  ('jogo-de-copos-de-vidro', 'Jogo de copos de vidro'),
  ('jogo-de-xicaras-de-cafe', 'Jogo de xícaras de café'),
  ('jogo-de-canecas', 'Jogo de canecas'),
  ('jogo-de-tacas', 'Jogo de taças'),
  ('jarra-de-vidro-com-tampa', 'Jarra de vidro com tampa'),
  ('garrafa-termica-para-cafe', 'Garrafa térmica para café'),
  ('jogo-de-travessas', 'Jogo de travessas'),
  ('saladeira', 'Saladeira'),
  ('jogo-de-potes-hermeticos-de-vidro', 'Jogo de potes herméticos de vidro'),
  ('jogo-de-potes-para-mantimentos', 'Jogo de potes para mantimentos'),
  ('kit-de-marmitas-de-vidro', 'Kit de marmitas de vidro'),
  ('porta-temperos', 'Porta-temperos'),
  ('kit-de-azeite-e-vinagre', 'Kit de azeite e vinagre'),
  ('jogo-de-assadeiras', 'Jogo de assadeiras'),
  ('jogo-de-refratarios-de-vidro', 'Jogo de refratários de vidro'),
  ('forma-de-bolo', 'Forma de bolo'),
  ('jogo-de-tigelas', 'Jogo de tigelas'),
  ('jogo-de-peneiras', 'Jogo de peneiras'),
  ('copo-medidor', 'Copo medidor'),
  ('jogo-de-tabuas-de-corte', 'Jogo de tábuas de corte'),
  ('escorredor-de-macarrao', 'Escorredor de macarrão'),
  ('escorredor-de-arroz', 'Escorredor de arroz'),
  ('escorredor-de-loucas', 'Escorredor de louças'),
  ('organizador-de-talheres', 'Organizador de talheres'),
  ('porta-detergente-e-esponja', 'Porta-detergente e esponja'),
  ('lixeira-de-cozinha-com-pedal', 'Lixeira de cozinha com pedal'),
  ('kit-de-panos-de-prato', 'Kit de panos de prato'),
  ('jogo-americano-de-6-lugares', 'Jogo americano de 6 lugares'),
  ('kit-de-tapetes-para-cozinha', 'Kit de tapetes para cozinha'),
  ('air-fryer-de-5-litros', 'Air fryer de 5 litros'),
  ('liquidificador', 'Liquidificador'),
  ('sanduicheira', 'Sanduicheira'),
  ('cafeteira-eletrica', 'Cafeteira elétrica')
) as gift(slug, name)
on conflict (slug) do nothing;

create or replace function public.get_public_gift_availability()
returns table (gift_slug text, is_available boolean)
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select
    g.slug,
    not exists (
      select 1
      from public.gift_reservations r
      where r.gift_id = g.id
        and r.status in ('reserved', 'purchase_reported')
        and (r.expires_at is null or r.expires_at > statement_timestamp())
    ) as is_available
  from public.gifts g
  where g.active and g.slug is not null
  order by g.name;
$$;

revoke execute on function public.get_public_gift_availability() from public;
grant execute on function public.get_public_gift_availability() to anon, authenticated;

create or replace function public.claim_gift_as_purchased(
  p_gift_slug text,
  p_full_name text
) returns uuid
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_gift_id uuid;
  v_guest_id uuid;
  v_reservation public.gift_reservations;
begin
  if p_gift_slug is null or p_gift_slug !~ '^[a-z0-9-]{1,120}$'
     or p_full_name is null or char_length(btrim(p_full_name)) not between 3 and 120 then
    raise exception 'invalid_gift_purchase';
  end if;

  select g.id into v_gift_id
  from public.gifts g
  where g.slug = p_gift_slug and g.active;

  if v_gift_id is null then
    raise exception 'gift_unavailable';
  end if;

  insert into public.guests (full_name)
  values (btrim(p_full_name))
  returning id into v_guest_id;

  v_reservation := public.reserve_gift(v_gift_id, v_guest_id, 1);

  update public.gift_reservations
  set status = 'purchase_reported', expires_at = null,
      purchase_reported_at = clock_timestamp(), updated_at = clock_timestamp()
  where id = v_reservation.id;

  return v_reservation.id;
exception
  when others then
    if sqlerrm = 'gift_unavailable' then
      raise;
    end if;
    raise;
end;
$$;

revoke execute on function public.claim_gift_as_purchased(text, text) from public, anon, authenticated;
grant execute on function public.claim_gift_as_purchased(text, text) to service_role;

create or replace function public.list_admin_gift_purchases()
returns table (gift_name text, guest_name text, purchased_at timestamptz)
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select g.name, guests.full_name, coalesce(r.purchase_reported_at, r.updated_at)
  from public.gift_reservations r
  join public.gifts g on g.id = r.gift_id
  join public.guests on guests.id = r.guest_id
  where r.status = 'purchase_reported'
  order by coalesce(r.purchase_reported_at, r.updated_at) desc;
$$;

revoke execute on function public.list_admin_gift_purchases() from public, anon, authenticated;
grant execute on function public.list_admin_gift_purchases() to service_role;
