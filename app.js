// TIME LUX — 25 fiches horlogères illustrées. Les prix non contractuels sont des estimations éditoriales.
// Seules les références 3 à 5 restent commandables : leur prix est déjà validé côté base de données.
const products = [
{id:1,brand:"Rolex",name:"Submariner Date",reference:"126610LN",category:"Sport",price:11200,priceLabel:"≈ 11 200 € · estimation indicative",orderable:false,image:"https://media.rolex.com/image/upload/q_auto/f_auto/t_v7-cover-majesty-landscape/c_limit%2Cw_1920/v1/a677b2c664f6/catalogue/2026/upright-c/m126610ln-0001",source:"https://www.rolex.com/watches/submariner/m126610ln-0001",year:"Collection lancée en 1953.",history:"Montre de plongée iconique, avec une silhouette Oyster immédiatement reconnaissable et une lunette de plongée unidirectionnelle.",movement:"Calibre 3235, automatique",power:"Environ 70 heures",case:"Oystersteel, 41 mm",water:"300 mètres",dial:"Noir",bezel:"Cerachrom noir unidirectionnel",confidence:"Caractéristiques vérifiées auprès de Rolex. Prix affiché à titre indicatif, non contractuel.",gallery:["https://media.rolex.com/image/upload/q_auto/f_auto/t_v7-cover-majesty-landscape/c_limit%2Cw_1920/v1/a677b2c664f6/catalogue/2026/bg/model-cover-background","https://media.rolex.com/image/upload/q_auto/f_auto/t_v7-cover-majesty-landscape/c_limit%2Cw_1920/v1/a677b2c664f6/catalogue/2026/bg/cover-shadow/shadow-submariner-41","https://media.rolex.com/image/upload/q_auto/f_auto/t_v7-cover-glimmer-landscape/c_limit%2Cw_1920/v1/a677b2c664f6/catalogue/2026/bg/reflection/glimmer-41"]},
{id:2,brand:"Patek Philippe",name:"Nautilus",reference:"5811/1G-001",category:"Prestige",price:72000,priceLabel:"≈ 72 000 € · estimation indicative",orderable:false,image:"https://patek-res.cloudinary.com/media/4827/51887",gallery:["https://patek-res.cloudinary.com/media/4827/51887","https://worldtechno.net/web/uploads/item/9674_0_1777431296_web.png"],source:"https://www.patek.com/en/collection/nautilus/5811-1g-001",year:"Collection Nautilus présentée en 1976.",history:"Une montre sport-chic à bracelet intégré, reconnaissable à son boîtier inspiré d'un hublot et à son cadran bleu.",movement:"Calibre 26-330 S C, automatique",power:"35 à 45 heures",case:"Or gris, 41 mm",water:"30 mètres",dial:"Bleu",bezel:"Octogonale aux angles adoucis",confidence:"Référence et caractéristiques selon Patek Philippe. Prix indicatif non contractuel."},
{id:3,brand:"Audemars Piguet",name:"Royal Oak Selfwinding",reference:"15510ST.OO.1320ST.06",category:"Prestige",price:29400,priceLabel:"29 400 € · prix régional consulté",orderable:true,image:"https://dynamicmedia.audemarspiguet.com/is/image/audemarspiguet/watch-936?dpr=off&fmt=avif-alpha&size=548%2C0",gallery:["https://dynamicmedia.audemarspiguet.com/is/image/audemarspiguet/watch-936?dpr=off&fmt=avif-alpha&size=548%2C0","https://www.kamine.co.jp/uploads/images/products/images/15510ST.OO.1320ST.06_1-1280x1280.jpg"],source:"https://www.audemarspiguet.com/gb/en/watch-collection/royal-oak/15510ST.OO.1320ST.06",year:"La Royal Oak originale est lancée en 1972.",history:"Créée par Gérald Genta, la Royal Oak a redéfini la montre de sport de luxe avec sa lunette octogonale et son bracelet intégré.",movement:"Calibre 4302, automatique",power:"Environ 70 heures",case:"Acier inoxydable, 41 mm",water:"50 mètres",dial:"Bleu Nuit, Nuage 50",bezel:"Octogonale en acier",confidence:"Prix régional consulté et caractéristiques officielles. À reconfirmer selon pays et taxes."},
{id:4,brand:"IWC Schaffhausen",name:"Portugieser Chronograph",reference:"IW371605",category:"Classique",price:9400,priceLabel:"9 400 € · prix régional consulté",orderable:true,image:"https://img.iwc.com/product-slideshow-thumbnail-1/8328d942f41efa95b37755a966ebfcf291128017.jpg",gallery:["https://img.iwc.com/product-slideshow-thumbnail-1/8328d942f41efa95b37755a966ebfcf291128017.jpg","https://www.altherr.de/_next/image?q=75&url=https%3A%2F%2Fbackend.altherr.de%2Fmedia%2F53%2Ff9%2Fef%2F1759522510%2FProduct_22743_Image_0.png%3Fts%3D1759522510&w=640"],source:"https://www.iwc.com/us-en/watches/portugieser/iw371605-portugieser-chronograph",year:"La famille Portugieser remonte à 1939.",history:"Un chronographe élégant inspiré des montres de marine, privilégiant la lisibilité et l'équilibre du cadran.",movement:"Calibre 69355, automatique",power:"46 heures",case:"Acier, 41 mm",water:"3 bar",dial:"Argenté",bezel:"Boîtier rond, bracelet cuir bleu",confidence:"Caractéristiques officielles IWC. Prix régional consulté, à reconfirmer."},
{id:5,brand:"Breitling",name:"Navitimer B01 Chronograph 43",reference:"AB0138211B1A1",category:"Sport",price:9850,priceLabel:"9 850 € · prix régional consulté",orderable:true,image:"https://www.rueschenbeck.de/media/b1/4a/50/1759411954/w8VZk0JPcVQ17uvECylhMP2D44uOprZHuETfTvf1.jpg?ts=1759411954",gallery:["https://www.rueschenbeck.de/media/b1/4a/50/1759411954/w8VZk0JPcVQ17uvECylhMP2D44uOprZHuETfTvf1.jpg?ts=1759411954","https://www.clemvercammen.be/Repository/AA-BENJI/Breitling-Omega-aanvul/257355_01_Breitling_Navitimer_B01_Chronograph_43_AB0138211B1A1_Juwelier_Clem_Vercammen_1_1.jpg"],source:"https://www.breitling.com/re-en/watches/navitimer/navitimer-b01-chronograph-43-my22/AB0138211B1A1/",year:"La Navitimer apparaît en 1952.",history:"Montre d'aviation emblématique avec règle à calcul circulaire, chronographe et trois compteurs contrastés.",movement:"Manufacture Breitling 01, automatique",power:"Environ 70 heures",case:"Acier, 43 mm",water:"30 mètres",dial:"Noir",bezel:"Règle à calcul bidirectionnelle",confidence:"Référence AB0138211B1A1 et prix régional recoupés chez des détaillants. À reconfirmer."},
{id:6,brand:"Longines",name:"Spirit Zulu Time",reference:"L3.812.4.63.6",category:"Classique",price:3400,priceLabel:"≈ 3 400 € · estimation indicative",orderable:false,image:"https://api.ecom.longines.com/media/catalog/product/w/a/watch-collection-longines-spirit-zulu-time-l3-812-4-63-6-7e1ea6-hero.png?w=1600",gallery:["https://api.ecom.longines.com/media/catalog/product/w/a/watch-collection-longines-spirit-zulu-time-l3-812-4-63-6-7e1ea6-hero.png?w=1600","https://www.my-watchsite.com/38698-thickbox_default/longines-spirit-zulu-time.jpg"],source:"https://www.longines.com/p/watch-longines-spirit-zulu-time-l3-812-4-63-6",year:"La désignation Zulu Time est liée à l'heure universelle en aviation.",history:"Une GMT de voyage issue de l'héritage aéronautique de Longines, conçue pour lire plusieurs fuseaux horaires.",movement:"Automatique GMT",power:"Environ 72 heures",case:"Acier, 42 mm",water:"10 bar",dial:"Anthracite",bezel:"Céramique",confidence:"Caractéristiques Longines. Prix indicatif non contractuel."},
{id:7,brand:"Rolex",name:"GMT-Master II",reference:"126710GRNR",category:"Sport",price:11800,priceLabel:"≈ 11 800 € · estimation indicative",orderable:false,image:"https://ad.kapoorwatch.com/content/images/rolexv7/upright/m126710grnr-0003_portrait.jpg",gallery:["https://ad.kapoorwatch.com/content/images/rolexv7/upright/m126710grnr-0003_portrait.jpg","https://api.esquirehk.com/var/site/storage/images/_aliases/img_804_w_only/7/5/0/3/6373057-1-chi-HK/m126710grnr-0003-.jpg"],source:"https://www.rolex.com/watches/gmt-master-ii/m126710grnr-0004",year:"La GMT-Master apparaît en 1955.",history:"Pensée pour les voyageurs, elle affiche deux fuseaux horaires grâce à son aiguille 24 heures et sa lunette bicolore.",movement:"Calibre 3285, automatique GMT",power:"Environ 70 heures",case:"Oystersteel, 40 mm",water:"100 mètres",dial:"Noir",bezel:"Cerachrom gris et noir",confidence:"Visuel correspondant à la famille et variante GRNR. Prix indicatif non contractuel."},
{id:8,brand:"Rolex",name:"Cosmograph Daytona",reference:"126500LN",category:"Sport",price:15500,priceLabel:"≈ 15 500 € · estimation indicative",orderable:false,image:"https://cdn.thehourglass.com/Watch_assets_webp/upright_watch_assets_portrait/m126500ln-0002.webp",gallery:["https://cdn.thehourglass.com/Watch_assets_webp/upright_watch_assets_portrait/m126500ln-0002.webp","https://www.watchclub.com/upload/watches/originali/watch-club-rolex-cosmograph-daytona-126500ln-latestmodel-ref-126500ln-year-2023-1702406702563-15587-wb.png"],source:"https://www.rolex.com/watches/cosmograph-daytona",year:"La Daytona est lancée en 1963.",history:"Chronographe associé à l'univers de la course automobile, doté d'une échelle tachymétrique et de compteurs dédiés.",movement:"Calibre 4131, automatique chronographe",power:"Environ 72 heures",case:"Oystersteel, 40 mm",water:"100 mètres",dial:"Noir",bezel:"Cerachrom noir avec échelle tachymétrique",confidence:"Référence et caractéristiques de la collection Rolex. Prix indicatif non contractuel."},
{id:9,brand:"Rolex",name:"Explorer II",reference:"226570",category:"Sport",price:11200,priceLabel:"≈ 11 200 € · estimation indicative",orderable:false,image:"https://cdn2.ethoswatches.com/rolex/pub/media/catalog/product/cache/a68df29a9e2afb500a8d2ce09034894d/m/2/m226570-0001-multiple-1.jpg",gallery:["https://cdn2.ethoswatches.com/rolex/pub/media/catalog/product/cache/a68df29a9e2afb500a8d2ce09034894d/m/2/m226570-0001-multiple-1.jpg","https://watchesbysjx.com/wp-content/uploads/2021/04/rolex-explorer-ii-white-226570-0001-5.jpg"],source:"https://www.rolex.com/watches/explorer-ii",year:"La première Explorer II est présentée en 1971.",history:"Montre robuste conçue pour les environnements exigeants, avec aiguille 24 heures et lunette fixe graduée.",movement:"Calibre 3285, automatique GMT",power:"Environ 70 heures",case:"Oystersteel, 42 mm",water:"100 mètres",dial:"Blanc",bezel:"Acier gradué 24 heures",confidence:"Caractéristiques de la référence Explorer II. Prix indicatif non contractuel."},
{id:10,brand:"Rolex",name:"Air-King",reference:"126900",category:"Classique",price:8200,priceLabel:"≈ 8 200 € · estimation indicative",orderable:false,image:"https://www.watchclub.com/upload/watches/gallery_big/watch-club-rolex-air-king-air-king-ref-126900-year-2023-1682522102647-15310-wb.png5.jpg",gallery:["https://www.watchclub.com/upload/watches/gallery_big/watch-club-rolex-air-king-air-king-ref-126900-year-2023-1682522102647-15310-wb.png5.jpg","https://res.cloudinary.com/wc-photo/image/upload/c_fill%2Cw_3000%2Ch_2000%2Cg_center/f_auto/q_auto/v1718766566/cms/Reference-Check--Rolex-Air-King-ref.-126900.1.0-market-_da019b0395?_a=BAVAfVDW0"],source:"https://www.rolex.com/watches/air-king",year:"La collection Air-King rend hommage aux pionniers de l'aviation.",history:"Une montre Oyster sportive au cadran noir très lisible, marqué par une combinaison distinctive de chiffres.",movement:"Calibre 3230, automatique",power:"Environ 70 heures",case:"Oystersteel, 40 mm",water:"100 mètres",dial:"Noir",bezel:"Lisse en acier",confidence:"Référence 126900. Prix indicatif non contractuel."},
{id:11,brand:"Rolex",name:"Sea-Dweller",reference:"126600",category:"Sport",price:14500,priceLabel:"≈ 14 500 € · estimation indicative",orderable:false,image:"https://www.watchclub.com/upload/watches/gallery_big/watch-club-rolex-sea-dweller-126600-50thanniversary-ref-126600-year-2019-1759769111344-16207-2.jpg",gallery:["https://www.watchclub.com/upload/watches/gallery_big/watch-club-rolex-sea-dweller-126600-50thanniversary-ref-126600-year-2019-1759769111344-16207-2.jpg","https://www.watchclub.com/upload/watches/originali/watch-club-rolex-sea-dweller-126600-50thanniversary-ref-126600-year-2033-1683036903089-15320-wb.png"],source:"https://www.rolex.com/watches/sea-dweller",year:"La Sea-Dweller est introduite en 1967.",history:"Une montre de plongée professionnelle dotée d'une valve à hélium et d'une étanchéité conçue pour les grandes profondeurs.",movement:"Calibre 3235, automatique",power:"Environ 70 heures",case:"Oystersteel, 43 mm",water:"1 220 mètres",dial:"Noir",bezel:"Cerachrom noir unidirectionnel",confidence:"Caractéristiques de la famille Sea-Dweller. Prix indicatif non contractuel."},
{id:12,brand:"Rolex",name:"Yacht-Master 40",reference:"126622",category:"Prestige",price:14500,priceLabel:"≈ 14 500 € · estimation indicative",orderable:false,image:"https://delugs.com/cdn/shop/files/Rolex_-_Yacht-Master_40_-_126622-0001_-_PRO_690x690_crop_center.jpg?v=1713947717",gallery:["https://delugs.com/cdn/shop/files/Rolex_-_Yacht-Master_40_-_126622-0001_-_PRO_690x690_crop_center.jpg?v=1713947717","https://wristaficionado.com/cdn/shop/files/rolex-yacht-master-40-126622-stainless-steel-blue-dial-2022-rolex-1206409315.jpg?v=1763486385&width=2160","https://watchesofwales.co.uk/cdn/shop/files/Untitled-1Artboard1copy_d76af55d-48b9-4416-99e6-e03dada8bbbf_800x.jpg?v=1685629331"],source:"https://www.rolex.com/watches/yacht-master",year:"La collection Yacht-Master est lancée en 1992.",history:"Une montre nautique raffinée associant une lunette tournante graduée à un boîtier Oyster et à un cadran ardoise.",movement:"Calibre 3235, automatique",power:"Environ 70 heures",case:"Oystersteel et platine, 40 mm",water:"100 mètres",dial:"Ardoise",bezel:"Lunette tournante en platine",confidence:"Référence 126622. Prix indicatif non contractuel."},
{id:13,brand:"Rolex",name:"Datejust 41",reference:"126334",category:"Classique",price:12200,priceLabel:"≈ 12 200 € · estimation indicative",orderable:false,image:"https://sands-uae.com/cdn/shop/files/rolex-datejust-41-126334-0001-blue-index-dial-oyster-bracelet.webp?v=1752144454&width=3840",gallery:["https://sands-uae.com/cdn/shop/files/rolex-datejust-41-126334-0001-blue-index-dial-oyster-bracelet.webp?v=1752144454&width=3840","https://empireluxury.vn/wp-content/uploads/2022/04/dong-ho-rolex-datejust-41-126334-0001-mat-so-xanh-sang-day-deo-oyster-5.jpg"],source:"https://www.rolex.com/watches/datejust",year:"La Datejust est présentée en 1945.",history:"Une montre classique à date instantanée, ici avec lunette cannelée, cadran bleu et bracelet Oyster.",movement:"Calibre 3235, automatique",power:"Environ 70 heures",case:"Oystersteel et or blanc, 41 mm",water:"100 mètres",dial:"Bleu",bezel:"Cannelée en or blanc",confidence:"Référence et style de configuration identifiés. Prix indicatif non contractuel."},
{id:14,brand:"Patek Philippe",name:"Aquanaut",reference:"5168G-001",category:"Prestige",price:49000,priceLabel:"≈ 49 000 € · estimation indicative",orderable:false,image:"https://www.rueschenbeck.de/media/31/57/6f/1759407182/1g0pDuJUzpy132Ptcn8JyXhSJZOOlG6q2hmbkpBx.jpg?ts=1759407182",gallery:["https://www.rueschenbeck.de/media/31/57/6f/1759407182/1g0pDuJUzpy132Ptcn8JyXhSJZOOlG6q2hmbkpBx.jpg?ts=1759407182","https://img.thehourglass.com/tachyon/2023/10/5168G-001_10.jpg?quality=90&w=3840"],source:"https://www.patek.com/en/collection/aquanaut",year:"L'Aquanaut fait ses débuts en 1997.",history:"Une interprétation sportive et contemporaine de Patek Philippe, reconnaissable à son cadran gaufré et à son bracelet composite.",movement:"Calibre automatique avec date",power:"Environ 45 heures",case:"Or gris, 42,2 mm",water:"120 mètres",dial:"Bleu nuit",bezel:"Octogonale arrondie",confidence:"Image et référence 5168G-001. Prix indicatif non contractuel."},
{id:15,brand:"Patek Philippe",name:"Calatrava",reference:"5227J-001",category:"Classique",price:36000,priceLabel:"≈ 36 000 € · estimation indicative",orderable:false,image:"https://cdn.hodinkee.com/uploads/block/gallery_entry/content_image/2142/5227J_001_img4.jpg",gallery:["https://cdn.hodinkee.com/uploads/block/gallery_entry/content_image/2142/5227J_001_img4.jpg","https://watchmydiamonds.com/wp-content/uploads/2025/01/calatrava_5227j001_yellow_gold_watch__pp0110.jpg"],source:"https://www.patek.com/en/collection/calatrava",year:"La Calatrava est lancée en 1932.",history:"Une montre habillée aux lignes épurées, boîtier rond en or jaune et fond officier articulé.",movement:"Calibre automatique avec date",power:"Environ 45 heures",case:"Or jaune, 39 mm",water:"30 mètres",dial:"Crème",bezel:"Lisse",confidence:"Référence 5227J-001 documentée. Prix indicatif non contractuel."},
{id:16,brand:"Audemars Piguet",name:"Code 11.59 Selfwinding",reference:"15210BC.OO.A002KB.01",category:"Prestige",price:39000,priceLabel:"≈ 39 000 € · estimation indicative",orderable:false,image:"https://firstclasstimepieces.com/cdn/shop/products/audemars-piguet-code-1159-41mm-15210bc-black-dial-first-class-timepieces-2_1080x.jpg?v=1590044135",source:"https://www.audemarspiguet.com/us/en/watch-collection/code-1159/15210BC.OO.A002KB.01",year:"La collection Code 11.59 est dévoilée en 2019.",history:"Une montre contemporaine caractérisée par son architecture de boîtier complexe, ses cornes ajourées et son cadran raffiné.",movement:"Calibre 4302, automatique",power:"70 heures",case:"Or blanc, 41 mm",water:"30 mètres",dial:"Noir fumé",bezel:"Lisse",confidence:"Référence AP documentée. Prix indicatif non contractuel.",gallery:["https://firstclasstimepieces.com/cdn/shop/products/audemars-piguet-code-1159-41mm-15210bc-black-dial-first-class-timepieces-2_1080x.jpg?v=1590044135"]},
{id:17,brand:"IWC Schaffhausen",name:"Portugieser Automatic 42",reference:"IW501701",category:"Classique",price:14500,priceLabel:"≈ 14 500 € · estimation indicative",orderable:false,image:"https://ijl.ca/cdn/shop/files/vmtl5f7jhkpnv8taxjha.png?v=1716494762&width=1880",gallery:["https://ijl.ca/cdn/shop/files/vmtl5f7jhkpnv8taxjha.png?v=1716494762&width=1880","https://kennedy.com.au/cdn/shop/files/iwc-portugieser-automatic-42-IW501701-2.jpg?crop=center&height=1200&v=1756359514&width=1200","https://elcronometro.com/wp-content/uploads/2024/10/IWC-Portugieser-Automatico-42-IW501701-4.jpg"],source:"https://www.iwc.com/us-en/watches/portugieser",year:"La lignée Portugieser remonte à 1939.",history:"Une grande montre de précision au cadran ouvert, avec petite seconde et indicateur de réserve de marche.",movement:"Calibre 52011, automatique",power:"168 heures",case:"Acier, 42,4 mm",water:"5 bar",dial:"Argenté",bezel:"Boîtier rond, bracelet cuir",confidence:"Référence IW501701. Prix indicatif non contractuel."},
{id:18,brand:"Longines",name:"Spirit Zulu Time 39 mm",reference:"L3.802.4.63.6",category:"Classique",price:3200,priceLabel:"≈ 3 200 € · estimation indicative",orderable:false,image:"https://api.ecom.longines.com/media/catalog/product/w/a/watch-collection-longines-spirit-zulu-time-l3-802-4-63-6-1f3e25-hero.png?w=2560",gallery:["https://api.ecom.longines.com/media/catalog/product/w/a/watch-collection-longines-spirit-zulu-time-l3-802-4-63-6-1f3e25-hero.png?w=2560","https://www.my-watchsite.com/38698-thickbox_default/longines-spirit-zulu-time.jpg"],source:"https://www.longines.com/p/watch-longines-spirit-zulu-time-l3-802-4-63-6",year:"La collection Spirit célèbre l'héritage des pionniers.",history:"Une GMT compacte de 39 mm avec lunette tournante et cadran anthracite, conçue pour les voyageurs.",movement:"Calibre L844.4, automatique GMT",power:"Environ 72 heures",case:"Acier, 39 mm",water:"10 bar",dial:"Anthracite",bezel:"Céramique verte",confidence:"Référence Longines L3.802.4.63.6. Prix indicatif non contractuel."},
{id:19,brand:"Longines",name:"HydroConquest GMT",reference:"L3.890.4.56.6",category:"Sport",price:3000,priceLabel:"≈ 3 000 € · estimation indicative",orderable:false,image:"https://amighini.it/65043-large_default/orologio-da-uomo-longines-hydroconquest-gmt.jpg",gallery:["https://amighini.it/65043-large_default/orologio-da-uomo-longines-hydroconquest-gmt.jpg","https://img.watchcrunch.com/6fq68HzN3AX18hah1WXohvSamSoYxXX4pG_vYtNqiHg/w%3A330/h%3A387/rt%3Afit/g%3Ace%3A0%3A0/dpr%3A3/aW1nOi8vMjAyNi8wMS8xMS9iY2YwOThhZC04NzQ0LTQzYzctYTE5OC04ODg0NGJkMDRjZTAuanBn.jpg"],source:"https://www.longines.com/watches/conquest/hydroconquest",year:"La ligne HydroConquest est dédiée aux sports nautiques.",history:"Une montre de plongée sportive associant lunette céramique, étanchéité élevée et lecture d'un second fuseau.",movement:"Automatique GMT",power:"Environ 72 heures",case:"Acier, 43 mm",water:"300 mètres",dial:"Noir",bezel:"Céramique unidirectionnelle",confidence:"Visuel HydroConquest GMT. Référence et disponibilité à confirmer auprès de Longines. Prix indicatif."},
{id:20,brand:"Omega",name:"Speedmaster Moonwatch Professional",reference:"310.30.42.50.01.002",category:"Sport",price:7800,priceLabel:"≈ 7 800 € · estimation indicative",orderable:false,image:"https://www.hughrice.co.uk/media/catalog/product/cache/f8158826193ba5faa8b862a9bd1eb9e9/0/0/00-40128.jpg",gallery:["https://www.hughrice.co.uk/media/catalog/product/cache/f8158826193ba5faa8b862a9bd1eb9e9/0/0/00-40128.jpg","https://kurz1948.ch/media/catalog/product/cache/dc39c6296bd7824015a0b1297a2841fa/3/1/310.30.42.50.01.002_01.png"],source:"https://www.omegawatches.com/watches/speedmaster/moonwatch",year:"La Speedmaster est lancée en 1957.",history:"Le chronographe devenu célèbre lors des missions lunaires, avec échelle tachymétrique et mouvement manuel.",movement:"Calibre 3861, remontage manuel",power:"50 heures",case:"Acier, 42 mm",water:"50 mètres",dial:"Noir",bezel:"Aluminium noir tachymétrique",confidence:"Référence 310.30.42.50.01.002 documentée. Prix indicatif non contractuel."},
{id:21,brand:"Omega",name:"Seamaster Diver 300M",reference:"210.30.42.20.03.001",category:"Sport",price:6500,priceLabel:"≈ 6 500 € · estimation indicative",orderable:false,image:"https://adm-horloger.com/cdn/shop/products/omega-seamaster-diver-300m-21030422003001-l_1000x.png?v=1662111109",gallery:["https://adm-horloger.com/cdn/shop/products/omega-seamaster-diver-300m-21030422003001-l_1000x.png?v=1662111109","https://www.hanak-brno.cz/user/categories/orig/seamaster_diver_300_result.jpg"],source:"https://www.omegawatches.com/watches/seamaster",year:"La Seamaster apparaît en 1948.",history:"Une montre de plongée contemporaine au cadran bleu décoré de vagues et à la lunette de plongée en céramique.",movement:"Calibre 8800, automatique Co-Axial",power:"55 heures",case:"Acier, 42 mm",water:"300 mètres",dial:"Bleu",bezel:"Céramique bleue",confidence:"Référence et caractéristiques de la famille Diver 300M. Prix indicatif non contractuel."},
{id:22,brand:"Cartier",name:"Tank Must Large",reference:"WSTA0136",category:"Classique",price:3900,priceLabel:"≈ 3 900 € · estimation indicative",orderable:false,image:"https://tiedex.co.uk/cdn/shop/files/17311716_1.jpg?v=1759930006&width=1080",gallery:["https://tiedex.co.uk/cdn/shop/files/17311716_1.jpg?v=1759930006&width=1080","https://cartiermx.vtexassets.com/arquivos/ids/229770/WSTA0136_4.jpg?v=639038468291600000"],source:"https://www.cartier.com/en-us/watches/collections/tank/tank-must-watch.html",year:"La Tank originale est créée en 1917.",history:"Un dessin rectangulaire emblématique inspiré des lignes des chars, avec chiffres romains et aiguilles bleuies.",movement:"Quartz haute autonomie",power:"Pile longue durée",case:"Acier, 33,7 × 25,5 mm",water:"30 mètres",dial:"Argenté",bezel:"Boîtier rectangulaire",confidence:"Référence WSTA0136. Prix indicatif non contractuel."},
{id:23,brand:"Cartier",name:"Santos de Cartier Medium",reference:"WSSA0029",category:"Prestige",price:7500,priceLabel:"≈ 7 500 € · estimation indicative",orderable:false,image:"https://assets.voila.id/voila/images/product/cartier/2product-WSSA0029-Xms-2024-01-08T0950500700.jpeg",gallery:["https://assets.voila.id/voila/images/product/cartier/2product-WSSA0029-Xms-2024-01-08T0950500700.jpeg","https://www.watchconnect.com.au/wordpress/wp-content/uploads/20250204_135108.jpg"],source:"https://www.cartier.com/en-us/watches/collections/santos-de-cartier.html",year:"La Santos est créée en 1904.",history:"Une des premières montres-bracelets conçues pour l'aviation, reconnaissable à ses vis apparentes et à son cadran carré.",movement:"Automatique",power:"Environ 40 heures",case:"Acier, 35,1 mm",water:"100 mètres",dial:"Argenté opalin",bezel:"Carrée à vis apparentes",confidence:"Référence WSSA0029. Prix indicatif non contractuel."},
{id:24,brand:"Jaeger-LeCoultre",name:"Reverso Classic Monoface",reference:"Q2602540",category:"Classique",price:7200,priceLabel:"≈ 7 200 € · estimation indicative",orderable:false,image:"https://jaeger-lecoultre.rokka.io/product-card-2/o-dpr-2/013fb21261008c01547d9d2145a16ca303f73529.jpg",gallery:["https://jaeger-lecoultre.rokka.io/product-card-2/o-dpr-2/013fb21261008c01547d9d2145a16ca303f73529.jpg","https://genevawatchco.com/cdn/shop/files/download-image_eb6774f5-5484-4230-b296-dd185d638bda.jpg?v=1743719714&width=2048"],source:"https://www.jaeger-lecoultre.com/us-en/watches/reverso",year:"La Reverso est créée en 1931.",history:"Son boîtier réversible protège le cadran et incarne le style Art déco de la manufacture.",movement:"Mécanique à remontage manuel",power:"Environ 42 heures",case:"Acier, rectangulaire",water:"3 bar",dial:"Argenté guilloché",bezel:"Boîtier réversible",confidence:"Image issue de la collection Reverso Classic. Prix indicatif non contractuel."},
{id:25,brand:"Tudor",name:"Black Bay 58",reference:"M79030B-0001",category:"Sport",price:4300,priceLabel:"≈ 4 300 € · estimation indicative",orderable:false,image:"https://img.thehourglass.com/tachyon/2024/01/M79030B-0001-tudor_watch_carousel_3_4-10-2023.jpg?quality=90&w=3840",gallery:["https://img.thehourglass.com/tachyon/2024/01/M79030B-0001-tudor_watch_carousel_3_4-10-2023.jpg?quality=90&w=3840","https://piazo.jp/image/blogimage/202007/0/TUDOR-BLACK-BAY-FIFTY-EIGHT-NAVY-BLUE-79030B.jpg"],source:"https://www.tudorwatch.com/en/watches/black-bay-58",year:"La Black Bay s'inspire de l'héritage de plongée Tudor.",history:"Une plongeuse néo-vintage aux proportions contenues, cadran bleu et aiguilles Snowflake caractéristiques.",movement:"Calibre MT5402, automatique",power:"Environ 70 heures",case:"Acier, 39 mm",water:"200 mètres",dial:"Bleu",bezel:"Aluminium bleu unidirectionnel",confidence:"Référence M79030B-0001. Prix indicatif non contractuel."}
];
const dbConfig=window.TIME_LUX_DB||{};
const dbReady=!!(dbConfig.url&&dbConfig.anonKey&&!dbConfig.url.includes("YOUR_PROJECT_ID")&&!dbConfig.anonKey.includes("YOUR_SUPABASE"));
let turnstileToken="",turnstileWidgetId=null;
function loadCart(){
 try{
  const raw=JSON.parse(localStorage.getItem("timelux-cart-v2")||"[]");
  if(!Array.isArray(raw))return [];
  const clean=[];
  for(const entry of raw){
   if(!entry||!Number.isSafeInteger(entry.id)||!Number.isSafeInteger(entry.qty))continue;
   const product=products.find(p=>p.id===entry.id&&p.orderable===true&&Number.isFinite(p.price)&&p.price>0);
   if(!product||entry.qty<1||entry.qty>5)continue;
   const existing=clean.find(item=>item.id===entry.id);
   if(existing)existing.qty=Math.min(5,existing.qty+entry.qty);
   else clean.push({id:entry.id,qty:entry.qty});
  }
  return clean;
 }catch{return [];}
}
let cart=loadCart(),active="Tous",activeBrand="Toutes",sortMode="featured",currentPage=1;
const PAGE_SIZE=12;
const euro=n=>new Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR"}).format(n);
// DOM references, looked up once.
const $=selector=>document.querySelector(selector);
const ui={grid:$("#product-grid"),pagination:$("#pagination"),count:$("#catalogue-count"),search:$("#search-input"),brand:$("#brand-filter"),cartCount:$("#cart-count"),cartTotal:$("#cart-total"),cartItems:$("#cart-items"),modal:$("#product-modal")};
// Builds DOM elements: every string is inserted as text, never parsed as HTML.
function el(tag,attrs={},...children){
 const node=document.createElement(tag);
 for(const [name,value] of Object.entries(attrs)){
  if(value===false||value===null||value===undefined)continue;
  node.setAttribute(name,value===true?"":String(value));
 }
 node.append(...children.filter(child=>child!==null&&child!==undefined&&child!==false));
 return node;
}
function productCard(p){
 const fallback=()=>el("div",{class:"reference-art image-unavailable"},
  el("span",{},"TIME LUX · "+p.brand.toUpperCase()),
  el("b",{},p.name),
  el("small",{},"RÉF. "+p.reference),
  el("em",{},"PHOTO INDISPONIBLE · CONSULTER LA FICHE OFFICIELLE"));
 let visual=p.image
  ?el("img",{loading:"lazy",src:p.image,alt:"Photo de "+p.brand+" "+p.name})
  :fallback();
 if(visual.tagName==="IMG")visual.addEventListener("error",()=>visual.replaceWith(fallback()),{once:true});
 return el("article",{class:"product-card"},
  el("button",{class:"product-open","data-detail":p.id,"aria-label":"Voir les détails de "+p.brand+" "+p.name},
   el("div",{class:"product-image"},visual,el("span",{class:"tag"},p.brand)),
   el("div",{class:"product-info"},
    el("div",{class:"product-meta"},p.category+" · Réf. "+p.reference),
    el("h3",{},p.name),
    el("div",{class:"product-desc"},[p.movement,p.power?"Réserve : "+p.power:"",p.water?"Étanchéité : "+p.water:""].filter(Boolean).join(" · ")),
    el("div",{class:"product-bottom"},el("span",{class:"price"},p.priceLabel|| (p.price===null?p.priceLabel:euro(p.price))),el("span",{class:"detail-link"},"DÉTAILS ↗")))));
}
function renderProducts(){
 const q=(ui.search?.value||"").trim().toLowerCase();
 const list=products.filter(p=>(active==="Tous"||p.category===active||(active==="Classiques"&&p.category==="Classique"))&&(activeBrand==="Toutes"||p.brand===activeBrand)&&(`${p.name} ${p.brand} ${p.category} ${p.reference}`).toLowerCase().includes(q));
 if(sortMode==="price-asc")list.sort((a,b)=>(a.price??Infinity)-(b.price??Infinity));
 if(sortMode==="price-desc")list.sort((a,b)=>(b.price??-Infinity)-(a.price??-Infinity));
 if(sortMode==="name")list.sort((a,b)=>a.name.localeCompare(b.name,"fr"));
 const pages=Math.max(1,Math.ceil(list.length/PAGE_SIZE));currentPage=Math.min(currentPage,pages);
 const shown=list.slice((currentPage-1)*PAGE_SIZE,currentPage*PAGE_SIZE);
 ui.count.textContent=list.length+" référence"+(list.length>1?"s":"")+" · page "+currentPage+" / "+pages;
 ui.grid.replaceChildren(...(shown.length?shown.map(productCard):[el("p",{class:"empty"},"Aucune montre ne correspond à votre recherche.")]));
 ui.pagination.replaceChildren(...(pages>1?[
  el("button",{"data-page":currentPage-1,disabled:currentPage===1},"← Précédent"),
  el("span",{},"Page "+currentPage+" sur "+pages),
  el("button",{"data-page":currentPage+1,disabled:currentPage===pages},"Suivant →")
 ]:[]));
}
function populateBrandFilter(){
 const brands=[...new Set(products.map(p=>p.brand))].sort((a,b)=>a.localeCompare(b,"fr"));
 ui.brand.replaceChildren(el("option",{value:"Toutes"},"Toutes les maisons"),...brands.map(b=>el("option",{value:b},b)));
}
let activeGallery=[],activeGalleryIndex=0;
function renderDetailGallery(){
 const root=ui.modal.querySelector("#detail-image");
 const src=activeGallery[activeGalleryIndex];
 const image=el("img",{class:"detail-main-image",src,alt:"Vue "+(activeGalleryIndex+1)+" de la montre",loading:"eager"});
 image.addEventListener("error",()=>{
  const failed=activeGallery[activeGalleryIndex];
  activeGallery=activeGallery.filter(url=>url!==failed);
  if(activeGallery.length){activeGalleryIndex=Math.min(activeGalleryIndex,activeGallery.length-1);renderDetailGallery();}
  else root.replaceChildren(el("div",{class:"reference-art image-unavailable detail-image-unavailable"},
   el("span",{},"TIME LUX · "+(products.find(p=>p.gallery?.includes(failed)||p.image===failed)?.brand||"ARCHIVE").toUpperCase()),
   el("b",{},"Photo indisponible"),
   el("small",{},"La fiche officielle de la manufacture reste accessible ci-contre.")));
 },{once:true});
 const controls=el("div",{class:"gallery-controls"},
  el("button",{type:"button","data-gallery":"prev",disabled:activeGallery.length<2,"aria-label":"Image précédente"},"‹"),
  el("span",{class:"gallery-counter"},(activeGalleryIndex+1)+" / "+activeGallery.length),
  el("button",{type:"button","data-gallery":"next",disabled:activeGallery.length<2,"aria-label":"Image suivante"},"›"));
 const thumbs=el("div",{class:"gallery-thumbs"},...activeGallery.map((url,i)=>{
  const thumb=el("img",{src:url,alt:"Miniature "+(i+1),loading:"lazy"});
  thumb.addEventListener("error",()=>thumb.closest("button")?.remove(),{once:true});
  return el("button",{type:"button",class:"gallery-thumb"+(i===activeGalleryIndex?" active":""),"data-gallery-index":i,"aria-label":"Afficher la photo "+(i+1)},thumb);
 }));
 const stage=el("div",{class:"gallery-stage"},image,controls);
 let touchStartX=0;
 stage.addEventListener("touchstart",event=>{touchStartX=event.changedTouches[0]?.screenX||0;},{passive:true});
 stage.addEventListener("touchend",event=>{const endX=event.changedTouches[0]?.screenX||0;const delta=endX-touchStartX;if(Math.abs(delta)>45&&activeGallery.length>1){activeGalleryIndex=(activeGalleryIndex+(delta<0?1:-1)+activeGallery.length)%activeGallery.length;renderDetailGallery();}},{passive:true});
 root.replaceChildren(stage,thumbs);
}
function openDetails(id){
 const p=products.find(x=>x.id===id);if(!p)return;
 const modal=ui.modal;
 const set=(selector,text)=>{modal.querySelector(selector).textContent=text};
 set("#detail-brand",p.brand);set("#detail-name",p.name);set("#detail-ref","Référence "+p.reference);
 set("#detail-price",p.priceLabel);set("#detail-history",p.history);set("#detail-year",p.year);set("#detail-confidence",p.confidence);
 const specs=[["Mouvement",p.movement],["Réserve de marche",p.power],["Boîtier",p.case],["Étanchéité",p.water],["Cadran",p.dial],["Lunette / détails",p.bezel]];
 modal.querySelector("#detail-specs").replaceChildren(...specs.map(([k,v])=>el("div",{class:"spec-row"},el("span",{},k),el("b",{},v))));
 activeGallery=[...new Set((p.gallery?.length?p.gallery:[p.image]).filter(Boolean))];activeGalleryIndex=0;
 if(activeGallery.length)renderDetailGallery();
 else modal.querySelector("#detail-image").textContent="Consultez la galerie officielle de la manufacture.";
 const add=modal.querySelector("#detail-add");add.hidden=p.orderable!==true;add.dataset.add=String(p.id);
 modal.querySelector("#detail-source").href=p.source;
 modal.classList.add("show");
}
function save(){try{localStorage.setItem("timelux-cart-v2",JSON.stringify(cart))}catch{}renderCart()}
function cartLine(x){
 const p=products.find(z=>z.id===x.id);if(!p)return null;
 return el("div",{class:"cart-line"},
  el("div",{},
   el("h4",{},p.brand+" · "+p.name),
   el("small",{},euro(p.price)),
   el("div",{class:"qty"},el("button",{"data-qty":p.id,"data-delta":-1},"−"),String(x.qty),el("button",{"data-qty":p.id,"data-delta":1},"+"))),
  el("b",{},euro(p.price*x.qty)));
}
function renderCart(){
 const count=cart.reduce((s,x)=>s+x.qty,0),total=cart.reduce((s,x)=>s+x.qty*(products.find(p=>p.id===x.id)?.price||0),0);
 ui.cartCount.textContent=count;
 ui.cartTotal.textContent=euro(total);
 const lines=cart.map(cartLine).filter(Boolean);
 ui.cartItems.replaceChildren(...(lines.length?lines:[el("div",{class:"empty"},"Votre panier est encore vide.")]));
}
document.addEventListener("click",e=>{
 const gallery=e.target.closest("[data-gallery]");
 if(gallery&&activeGallery.length>1){activeGalleryIndex=(activeGalleryIndex+(gallery.dataset.gallery==="next"?1:-1)+activeGallery.length)%activeGallery.length;renderDetailGallery();return;}
 const thumb=e.target.closest("[data-gallery-index]");
 if(thumb){activeGalleryIndex=Number(thumb.dataset.galleryIndex);renderDetailGallery();return;}
 const detail=e.target.closest("[data-detail]");if(detail){openDetails(+detail.dataset.detail);return;}
 const add=e.target.closest("[data-add]");if(add){const id=+add.dataset.add,p=products.find(x=>x.id===id);if(!p||p.orderable!==true||!Number.isFinite(p.price)||p.price<=0)return;const item=cart.find(x=>x.id===id);if(item){if(item.qty>=5)return;item.qty+=1}else cart.push({id,qty:1});save();document.querySelector("#product-modal").classList.remove("show");openCart();return;}
 const qty=e.target.closest("[data-qty]");if(qty){const item=cart.find(x=>x.id===+qty.dataset.qty);if(item){const delta=Number(qty.dataset.delta);if(delta!==-1&&delta!==1)return;const next=item.qty+delta;if(next<=0)cart=cart.filter(x=>x!==item);else if(next<=5)item.qty=next;save();}}
});
document.querySelector("#filters").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;active=b.dataset.category;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));renderProducts()});
document.querySelector("#search-input").addEventListener("input",()=>{currentPage=1;renderProducts()});
document.querySelector("#brand-filter").addEventListener("change",e=>{activeBrand=e.target.value;currentPage=1;renderProducts()});
document.querySelector("#sort-filter").addEventListener("change",e=>{sortMode=e.target.value;currentPage=1;renderProducts()});
document.querySelector("#pagination").addEventListener("click",e=>{const b=e.target.closest("[data-page]");if(!b||b.disabled)return;currentPage=+b.dataset.page;renderProducts();document.querySelector("#collection").scrollIntoView({behavior:"smooth",block:"start"})});
const drawer=document.querySelector("#cart-drawer"),overlay=document.querySelector("#overlay");
function openCart(){drawer.classList.add("open");overlay.classList.add("show")}
function closeCart(){drawer.classList.remove("open");overlay.classList.remove("show")}
document.querySelector("#cart-open").onclick=openCart;
document.querySelector("#cart-close").onclick=closeCart;
overlay.onclick=closeCart;
document.querySelector("#detail-close").onclick=()=>document.querySelector("#product-modal").classList.remove("show");
document.querySelector("#product-modal").addEventListener("click",e=>{if(e.target.id==="product-modal")e.currentTarget.classList.remove("show")});
document.querySelector("#checkout").onclick=()=>{if(!cart.length)return;document.querySelector("#checkout-modal").classList.add("show");closeCart();const message=document.querySelector("#form-message");if(!dbReady||!dbConfig.turnstileSiteKey){message.textContent="Commandes désactivées : la configuration Supabase et la clé publique Turnstile sont nécessaires.";return;}if(!window.turnstile){message.textContent="Le contrôle anti-robot est indisponible. Réessayez plus tard.";return;}if(turnstileWidgetId===null){turnstileWidgetId=window.turnstile.render("#turnstile-container",{sitekey:dbConfig.turnstileSiteKey,callback:token=>{turnstileToken=token;},"expired-callback":()=>{turnstileToken="";message.textContent="La vérification a expiré. Recommencez.";},"error-callback":()=>{turnstileToken="";message.textContent="Échec du contrôle anti-robot."}});}};
document.querySelector("#modal-close").onclick=()=>document.querySelector("#checkout-modal").classList.remove("show");
document.querySelector("#checkout-form").addEventListener("submit",async e=>{
 e.preventDefault();
 const message=document.querySelector("#form-message");
 const submitButton=e.target.querySelector('button[type="submit"]');
 if(submitButton.disabled)return;
 if(!dbReady||!dbConfig.turnstileSiteKey){message.textContent="Le système de commande n’est pas activé. Votre panier est conservé.";return;}
 if(!turnstileToken){message.textContent="Veuillez effectuer le contrôle anti-robot avant de continuer.";return;}
 if(!cart.length){message.textContent="Votre panier est vide.";return;}
 submitButton.disabled=true;
 message.textContent="Envoi sécurisé de votre demande…";
 const data=Object.fromEntries(new FormData(e.target));
 try{
  const response=await fetch(dbConfig.url.replace(/\/$/,"")+"/functions/v1/create-order",{
   method:"POST",
   headers:{apikey:dbConfig.anonKey,Authorization:"Bearer "+dbConfig.anonKey,"Content-Type":"application/json"},
   body:JSON.stringify({customer:data,items:cart.map(x=>({id:x.id,qty:x.qty})),turnstileToken}),
   signal:AbortSignal.timeout(15000)
  });
  let result;
  try{result=await response.json()}catch{throw new Error("Réponse serveur invalide")}
  if(!response.ok)throw new Error("Le serveur a refusé la demande. Vérifiez les champs et réessayez.");
  if(!result||typeof result.order_id!=="string"||!Number.isFinite(Number(result.total)))throw new Error("Impossible de confirmer la demande.");
  message.textContent="Votre demande a été enregistrée. Référence : "+result.order_id+". Total estimé : "+euro(Number(result.total))+". Aucun paiement n’a été effectué.";
  cart=[];save();e.target.reset();
 }catch{
  message.textContent="Échec de l’enregistrement ou délai dépassé. Votre panier est conservé. Réessayez plus tard.";
 }finally{
  // A Turnstile token is single-use: get a new one after every attempt.
  turnstileToken="";if(turnstileWidgetId!==null)window.turnstile?.reset(turnstileWidgetId);
  submitButton.disabled=false;
 }
});
document.querySelector("#menu-toggle").onclick=()=>{const n=document.querySelector("nav");n.style.display=n.style.display==="flex"?"none":"flex"};
document.querySelector("#search-toggle").onclick=()=>{document.querySelector("#search-row").scrollIntoView({behavior:"smooth"});document.querySelector("#search-input").focus()};
populateBrandFilter();renderProducts();renderCart();
