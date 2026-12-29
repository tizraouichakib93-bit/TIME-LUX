-- Disable all legacy generated/demo catalogue rows.
-- Only the three products with a reviewed regional price remain purchasable.
update public.products set is_active = false;

update public.products
set is_active = true
where
  (id = 3 and brand = 'Audemars Piguet' and name = 'Royal Oak Selfwinding' and price = 29400)
  or (id = 4 and brand = 'IWC Schaffhausen' and name = 'Portugieser Chronograph' and price = 9400)
  or (id = 5 and brand = 'Breitling' and name = 'Navitimer B01 Chronograph 43' and price = 9850);

-- Fail closed if the expected reviewed catalogue rows are not present.
do $$
begin
  if (select count(*) from public.products where is_active = true) <> 3 then
    raise exception 'TIME LUX catalogue integrity check failed: expected exactly three priced references';
  end if;
end;
$$;
