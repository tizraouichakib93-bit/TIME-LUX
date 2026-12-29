-- Replace the generated demo catalogue with the six reviewed TIME LUX references.
-- Quote-only items stay inactive for checkout until a reliable sale price is confirmed.
update public.products set is_active = false;

insert into public.products(id,brand,name,category,price,image,description,is_active) values
(1,'Rolex','Submariner Date','Sport',0,'https://www.rolex.com/watches/submariner/m126610ln-0001','Reference 126610LN. Calibre 3235, 41 mm Oystersteel, 300 m water resistance. Price on request; not available for checkout.',false),
(2,'Patek Philippe','Nautilus','Prestige',0,'https://www.patek.com/en/collection/nautilus/5811-1g-001','Reference 5811/1G-001. Calibre 26-330 S C, white gold 41 mm. Price on request; not available for checkout.',false),
(3,'Audemars Piguet','Royal Oak Selfwinding','Prestige',29400,'https://www.audemarspiguet.com/gb/en/watch-collection/royal-oak/15510ST.OO.1320ST.06','Reference 15510ST.OO.1320ST.06. Calibre 4302, steel 41 mm. Official regional price; reconfirm before sale.',true),
(4,'IWC Schaffhausen','Portugieser Chronograph','Classique',9400,'https://img.iwc.com/product-slideshow-thumbnail-1/8328d942f41efa95b37755a966ebfcf291128017.jpg','Reference IW371605. Calibre 69355, steel 41 mm, 46-hour power reserve. Official regional price; reconfirm before sale.',true),
(5,'Breitling','Navitimer B01 Chronograph 43','Sport',9850,'https://www.breitling.com/re-en/watches/navitimer/navitimer-b01-chronograph-43-my22/AB0138211B1A1/','Reference AB0138211B1A1. Manufacture Breitling 01, 43 mm steel. Official regional price; reconfirm before sale.',true),
(6,'Longines','Spirit Zulu Time','Classique',0,'https://www.longines.com/p/watch-longines-spirit-zulu-time-l3-812-4-63-6','Reference L3.812.4.63.6. Automatic GMT, 42 mm steel, 72-hour power reserve. Price on request; not available for checkout.',false)
on conflict (id) do update set brand=excluded.brand,name=excluded.name,category=excluded.category,price=excluded.price,image=excluded.image,description=excluded.description,is_active=excluded.is_active;

-- Never accept checkout against the former generated IDs if this migration was not applied.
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
  if not exists (select 1 from public.products where id=3 and brand='Audemars Piguet' and name='Royal Oak Selfwinding' and is_active)
     or not exists (select 1 from public.products where id=4 and brand='IWC Schaffhausen' and name='Portugieser Chronograph' and is_active)
     or not exists (select 1 from public.products where id=5 and brand='Breitling' and name='Navitimer B01 Chronograph 43' and is_active) then
    raise exception 'Apply TIME LUX verified catalogue migration before accepting orders';
  end if;
  if coalesce(trim(p_customer->>'name'),'') = '' or coalesce(trim(p_customer->>'email'),'') = '' or coalesce(trim(p_customer->>'country'),'') = '' or coalesce(trim(p_customer->>'address'),'') = '' then
    raise exception 'Please complete all customer fields';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 30 then
    raise exception 'Invalid order items';
  end if;
  for v_item in select value from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'qty')::integer;
    if v_qty < 1 or v_qty > 20 then raise exception 'Invalid quantity'; end if;
    select * into v_product from public.products where id=(v_item->>'id')::integer and is_active=true;
    if not found or v_product.price <= 0 then raise exception 'A product is unavailable for checkout'; end if;
    v_total := v_total + v_product.price*v_qty;
  end loop;
  insert into public.orders(customer_name,email,country,address,total)
  values(trim(p_customer->>'name'),trim(p_customer->>'email'),trim(p_customer->>'country'),trim(p_customer->>'address'),v_total)
  returning id into v_order_id;
  for v_item in select value from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'qty')::integer;
    select * into v_product from public.products where id=(v_item->>'id')::integer and is_active=true;
    insert into public.order_items(order_id,product_id,brand,product_name,unit_price,quantity)
    values(v_order_id,v_product.id,v_product.brand,v_product.name,v_product.price,v_qty);
  end loop;
  return jsonb_build_object('order_id',v_order_id,'total',v_total,'status','pending');
end;
$$;
