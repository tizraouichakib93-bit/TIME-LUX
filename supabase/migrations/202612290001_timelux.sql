-- TIME LUX database schema for Supabase (PostgreSQL)
create extension if not exists pgcrypto;

create table if not exists public.products (
  id integer primary key,
  brand text not null,
  name text not null,
  category text not null,
  price numeric(12,2) not null check (price >= 0),
  image text not null,
  description text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  email text not null,
  country text not null,
  address text not null,
  total numeric(12,2) not null check (total >= 0),
  status text not null default 'pending' check (status in ('pending','confirmed','cancelled','paid','shipped')),
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id integer not null references public.products(id),
  brand text not null,
  product_name text not null,
  unit_price numeric(12,2) not null,
  quantity integer not null check (quantity between 1 and 20)
);

alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products" on public.products for select to anon, authenticated using (is_active = true);
revoke all on public.orders, public.order_items from anon, authenticated;
revoke insert, update, delete on public.products from anon, authenticated;

create or replace function public.place_order(p_customer jsonb, p_items jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_total numeric(12,2) := 0;
  v_item jsonb;
  v_product public.products%rowtype;
  v_qty integer;
begin
  if coalesce(trim(p_customer->>'name'),'') = '' or
     coalesce(trim(p_customer->>'email'),'') = '' or
     coalesce(trim(p_customer->>'country'),'') = '' or
     coalesce(trim(p_customer->>'address'),'') = '' then
    raise exception 'Please complete all customer fields';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 30 then
    raise exception 'Invalid order items';
  end if;
  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'qty')::integer;
    if v_qty < 1 or v_qty > 20 then raise exception 'Invalid quantity'; end if;
    select * into v_product from public.products where id = (v_item->>'id')::integer and is_active = true;
    if not found then raise exception 'A product is unavailable'; end if;
    v_total := v_total + v_product.price * v_qty;
  end loop;
  insert into public.orders(customer_name,email,country,address,total)
  values (trim(p_customer->>'name'),trim(p_customer->>'email'),trim(p_customer->>'country'),trim(p_customer->>'address'),v_total)
  returning id into v_order_id;
  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'qty')::integer;
    select * into v_product from public.products where id = (v_item->>'id')::integer and is_active = true;
    insert into public.order_items(order_id,product_id,brand,product_name,unit_price,quantity)
    values(v_order_id,v_product.id,v_product.brand,v_product.name,v_product.price,v_qty);
  end loop;
  return jsonb_build_object('order_id',v_order_id,'total',v_total,'status','pending');
end;
$$;
revoke all on function public.place_order(jsonb,jsonb) from public;
grant execute on function public.place_order(jsonb,jsonb) to anon, authenticated;

insert into public.products(id,brand,name,category,price,image,description,is_active) values
(1, 'Rolex', 'Submariner Date', 'Femme', 8500, 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(2, 'Rolex', 'Datejust 41', 'Homme', 9450, 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(3, 'Rolex', 'Day-Date 40', 'Homme', 10400, 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(4, 'Rolex', 'GMT-Master II', 'Homme', 11350, 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(5, 'Rolex', 'Oyster Perpetual 41', 'Femme', 12300, 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(6, 'Rolex', 'Cosmograph Daytona', 'Homme', 13250, 'https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(7, 'Rolex', 'Explorer 40', 'Homme', 14200, 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(8, 'Rolex', 'Yacht-Master 40', 'Homme', 15150, 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(9, 'Rolex', 'Sea-Dweller', 'Femme', 16100, 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(10, 'Rolex', 'Lady-Datejust', 'Homme', 17050, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(11, 'Patek Philippe', 'Nautilus', 'Femme', 18000, 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(12, 'Patek Philippe', 'Aquanaut', 'Homme', 22200, 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(13, 'Patek Philippe', 'Calatrava', 'Classique', 26400, 'https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(14, 'Patek Philippe', 'Complications Annual Calendar', 'Classique', 30600, 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(15, 'Patek Philippe', 'Grand Complications Perpetual Calendar', 'Femme', 34800, 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(16, 'Patek Philippe', 'Golden Ellipse', 'Homme', 39000, 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(17, 'Patek Philippe', 'Twenty~4', 'Classique', 43200, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(18, 'Patek Philippe', 'Cubitus', 'Classique', 47400, 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(19, 'Patek Philippe', 'Gondolo', 'Femme', 51600, 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(20, 'Patek Philippe', 'World Time', 'Homme', 55800, 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(21, 'Audemars Piguet', 'Royal Oak Selfwinding', 'Femme', 14000, 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(22, 'Audemars Piguet', 'Royal Oak Chronograph', 'Homme', 16600, 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(23, 'Audemars Piguet', 'Royal Oak Offshore', 'Homme', 19200, 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(24, 'Audemars Piguet', 'Code 11.59', 'Homme', 21800, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(25, 'Audemars Piguet', 'Royal Oak Perpetual Calendar', 'Femme', 24400, 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(26, 'Audemars Piguet', 'Royal Oak Jumbo', 'Homme', 27000, 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(27, 'Audemars Piguet', 'Royal Oak Concept', 'Homme', 29600, 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(28, 'Audemars Piguet', 'Royal Oak Dual Time', 'Homme', 32200, 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(29, 'Audemars Piguet', 'Royal Oak Tourbillon', 'Femme', 34800, 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(30, 'Audemars Piguet', 'Royal Oak Mini', 'Homme', 37400, 'https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(31, 'Omega', 'Speedmaster Moonwatch', 'Femme', 3200, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(32, 'Omega', 'Seamaster Diver 300M', 'Homme', 3620, 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(33, 'Omega', 'Aqua Terra 150M', 'Classique', 4040, 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(34, 'Omega', 'Constellation', 'Classique', 4460, 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(35, 'Omega', 'De Ville Prestige', 'Femme', 4880, 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(36, 'Omega', 'Planet Ocean', 'Homme', 5300, 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(37, 'Omega', 'Seamaster 300', 'Classique', 5720, 'https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(38, 'Omega', 'Speedmaster 38', 'Classique', 6140, 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(39, 'Omega', 'De Ville Trésor', 'Femme', 6560, 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(40, 'Omega', 'Railmaster', 'Homme', 6980, 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(41, 'Cartier', 'Santos de Cartier', 'Femme', 2800, 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(42, 'Cartier', 'Tank Française', 'Homme', 3150, 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(43, 'Cartier', 'Ballon Bleu', 'Femme', 3500, 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(44, 'Cartier', 'Panthère de Cartier', 'Femme', 3850, 'https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(45, 'Cartier', 'Tank Must', 'Femme', 4200, 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(46, 'Cartier', 'Pasha de Cartier', 'Homme', 4550, 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(47, 'Cartier', 'Santos-Dumont', 'Femme', 4900, 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(48, 'Cartier', 'Baignoire', 'Femme', 5250, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(49, 'Cartier', 'Ronde Must', 'Femme', 5600, 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(50, 'Cartier', 'Clé de Cartier', 'Homme', 5950, 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(51, 'TAG Heuer', 'Carrera Chronograph', 'Femme', 1900, 'https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(52, 'TAG Heuer', 'Monaco Chronograph', 'Homme', 2140, 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(53, 'TAG Heuer', 'Aquaracer Professional 300', 'Sport', 2380, 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(54, 'TAG Heuer', 'Formula 1', 'Sport', 2620, 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(55, 'TAG Heuer', 'Autavia', 'Femme', 2860, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(56, 'TAG Heuer', 'Carrera Glassbox', 'Homme', 3100, 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(57, 'TAG Heuer', 'Carrera Date', 'Sport', 3340, 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(58, 'TAG Heuer', 'Link', 'Sport', 3580, 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(59, 'TAG Heuer', 'Monza', 'Femme', 3820, 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(60, 'TAG Heuer', 'Aquaracer GMT', 'Homme', 4060, 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(61, 'Tudor', 'Black Bay 58', 'Femme', 2600, 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(62, 'Tudor', 'Pelagos 39', 'Homme', 2860, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(63, 'Tudor', 'Black Bay Chrono', 'Homme', 3120, 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(64, 'Tudor', 'Ranger', 'Homme', 3380, 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(65, 'Tudor', 'Royal', 'Femme', 3640, 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(66, 'Tudor', '1926', 'Homme', 3900, 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(67, 'Tudor', 'Black Bay GMT', 'Homme', 4160, 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(68, 'Tudor', 'Black Bay Pro', 'Homme', 4420, 'https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(69, 'Tudor', 'Clair de Rose', 'Femme', 4680, 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(70, 'Tudor', 'Pelagos FXD', 'Homme', 4940, 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(71, 'Breitling', 'Navitimer B01 Chronograph', 'Femme', 3900, 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(72, 'Breitling', 'Superocean Heritage', 'Homme', 4380, 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(73, 'Breitling', 'Chronomat', 'Sport', 4860, 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(74, 'Breitling', 'Premier B09 Chronograph', 'Sport', 5340, 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(75, 'Breitling', 'Avenger', 'Femme', 5820, 'https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(76, 'Breitling', 'Top Time', 'Homme', 6300, 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(77, 'Breitling', 'Superocean', 'Sport', 6780, 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(78, 'Breitling', 'Endurance Pro (quartz)', 'Sport', 7260, 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(79, 'Breitling', 'Navitimer Automatic', 'Femme', 7740, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(80, 'Breitling', 'Classic AVI', 'Homme', 8220, 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(81, 'IWC Schaffhausen', 'Pilot''s Watch Mark XX', 'Femme', 4200, 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(82, 'IWC Schaffhausen', 'Portugieser Chronograph', 'Homme', 4850, 'https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(83, 'IWC Schaffhausen', 'Portofino Automatic', 'Homme', 5500, 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(84, 'IWC Schaffhausen', 'Big Pilot''s Watch', 'Homme', 6150, 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(85, 'IWC Schaffhausen', 'Ingenieur Automatic', 'Femme', 6800, 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(86, 'IWC Schaffhausen', 'Pilot''s Watch Chronograph', 'Homme', 7450, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(87, 'IWC Schaffhausen', 'Portugieser Automatic', 'Homme', 8100, 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(88, 'IWC Schaffhausen', 'Aquatimer', 'Homme', 8750, 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(89, 'IWC Schaffhausen', 'Da Vinci Automatic', 'Femme', 9400, 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(90, 'IWC Schaffhausen', 'Pilot''s Watch UTC', 'Homme', 10050, 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(91, 'Longines', 'Master Collection', 'Femme', 1400, 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(92, 'Longines', 'Spirit Zulu Time', 'Homme', 1580, 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(93, 'Longines', 'HydroConquest', 'Classique', 1760, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(94, 'Longines', 'DolceVita', 'Classique', 1940, 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(95, 'Longines', 'Legend Diver', 'Femme', 2120, 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(96, 'Longines', 'Conquest', 'Homme', 2300, 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(97, 'Longines', 'Flagship Heritage', 'Classique', 2480, 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(98, 'Longines', 'PrimaLuna', 'Classique', 2660, 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true),
(99, 'Longines', 'Spirit 37', 'Femme', 2840, 'https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Finition horlogère soignée · Référence à confirmer', true),
(100, 'Longines', 'Présence', 'Homme', 3020, 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?auto=format&fit=crop&w=800&q=85', 'Montre traditionnelle · Mouvement automatique · Référence à confirmer', true)
on conflict (id) do update set brand=excluded.brand,name=excluded.name,category=excluded.category,price=excluded.price,image=excluded.image,description=excluded.description,is_active=excluded.is_active;
