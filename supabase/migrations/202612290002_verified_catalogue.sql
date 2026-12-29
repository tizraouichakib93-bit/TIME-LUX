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
