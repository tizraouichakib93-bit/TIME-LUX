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


-- Catalogue data is maintained in the later reviewed migration. Do not seed demo products or estimated prices here.
