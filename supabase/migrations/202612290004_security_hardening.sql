-- TIME LUX security hardening. Apply after migration 003.
begin;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.products enable row level security;
drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products" on public.products for select to anon, authenticated using (is_active = true);
revoke all on table public.orders, public.order_items from anon, authenticated;
revoke insert, update, delete, truncate, references, trigger on table public.products from anon, authenticated;
grant select on table public.products to anon, authenticated;
do $$
declare p record;
begin
 for p in select schemaname,tablename,policyname from pg_policies where schemaname='public' and tablename in ('orders','order_items')
 loop execute format('drop policy %I on %I.%I',p.policyname,p.schemaname,p.tablename); end loop;
end $$;
create or replace function public.place_order(p_customer jsonb, p_items jsonb)
returns jsonb language plpgsql security definer
set search_path = pg_catalog, public
set statement_timeout = '5s'
set lock_timeout = '2s'
as $function$
declare
 v_order_id uuid; v_total numeric(12,2):=0; v_item jsonb; v_product public.products%rowtype;
 v_qty integer; v_id integer; v_name text; v_email text; v_country text; v_address text; v_count integer;
begin
 if p_customer is null or pg_catalog.jsonb_typeof(p_customer)<>'object' or pg_catalog.pg_column_size(p_customer)>8192 then
  raise exception using errcode='22023',message='Invalid customer details';
 end if;
 if p_items is null or pg_catalog.jsonb_typeof(p_items)<>'array' or pg_catalog.jsonb_array_length(p_items)<1
    or pg_catalog.jsonb_array_length(p_items)>10 or pg_catalog.pg_column_size(p_items)>4096 then
  raise exception using errcode='22023',message='Invalid order items';
 end if;
 v_name:=pg_catalog.btrim(p_customer->>'name'); v_email:=pg_catalog.lower(pg_catalog.btrim(p_customer->>'email'));
 v_country:=pg_catalog.btrim(p_customer->>'country'); v_address:=pg_catalog.btrim(p_customer->>'address');
 if v_name is null or pg_catalog.length(v_name) not between 2 and 100
    or v_email is null or pg_catalog.length(v_email)>254
    or v_email !~ '^[A-Za-z0-9.!#$%&''*+/=?^_`{|}~-]+@[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?(\.[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$'
    or v_country is null or pg_catalog.length(v_country) not between 2 and 80
    or v_address is null or pg_catalog.length(v_address) not between 5 and 500 then
  raise exception using errcode='22023',message='Please check the customer details';
 end if;
 select pg_catalog.count(*) into v_count from pg_catalog.jsonb_array_elements(p_items);
 if v_count<>(select pg_catalog.count(distinct (x.value->>'id')) from pg_catalog.jsonb_array_elements(p_items) as x(value)) then
  raise exception using errcode='22023',message='Duplicate products are not allowed';
 end if;
 for v_item in select value from pg_catalog.jsonb_array_elements(p_items) loop
  if pg_catalog.jsonb_typeof(v_item)<>'object' or coalesce(v_item->>'id','') !~ '^[1-9][0-9]{0,8}$'
     or coalesce(v_item->>'qty','') !~ '^[1-9][0-9]?$' then
   raise exception using errcode='22023',message='Invalid product or quantity';
  end if;
  v_id:=(v_item->>'id')::integer; v_qty:=(v_item->>'qty')::integer;
  if v_qty<1 or v_qty>5 then raise exception using errcode='22023',message='Quantity limit exceeded'; end if;
  select * into v_product from public.products where id=v_id and is_active=true and price>0 for share;
  if not found then raise exception using errcode='22023',message='A product is unavailable for checkout'; end if;
  v_total:=v_total+v_product.price*v_qty;
 end loop;
 if v_total<=0 or v_total>1000000 then raise exception using errcode='22023',message='Order total is outside allowed limits'; end if;
 insert into public.orders(customer_name,email,country,address,total) values(v_name,v_email,v_country,v_address,v_total) returning id into v_order_id;
 for v_item in select value from pg_catalog.jsonb_array_elements(p_items) loop
  v_id:=(v_item->>'id')::integer; v_qty:=(v_item->>'qty')::integer;
  select * into v_product from public.products where id=v_id and is_active=true and price>0;
  insert into public.order_items(order_id,product_id,brand,product_name,unit_price,quantity)
  values(v_order_id,v_product.id,v_product.brand,v_product.name,v_product.price,v_qty);
 end loop;
 return pg_catalog.jsonb_build_object('order_id',v_order_id,'total',v_total,'status','pending');
end;
$function$;
revoke all on function public.place_order(jsonb,jsonb) from public;
revoke all on function public.place_order(jsonb,jsonb) from anon, authenticated;
grant execute on function public.place_order(jsonb,jsonb) to anon, authenticated;
commit;
