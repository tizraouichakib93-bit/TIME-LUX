// TIME LUX — catalogue éditorial vérifié. Prix en EUR uniquement lorsqu'une page officielle les affiche.
const products = [
{id:1,brand:"Rolex",name:"Submariner Date",reference:"126610LN",category:"Sport",price:null,priceLabel:"Prix sur demande",image:null,source:"https://www.rolex.com/watches/submariner/m126610ln-0001",year:"La collection Submariner est lancée en 1953.",history:"La Submariner est l'une des montres de plongée emblématiques de Rolex. Cette référence moderne reprend les codes historiques de la collection.",movement:"Calibre 3235, mécanique à remontage automatique",power:"Environ 70 heures",case:"Oystersteel, 41 mm",water:"300 mètres",dial:"Cadran noir",bezel:"Lunette tournante unidirectionnelle avec insert Cerachrom noir",confidence:"Caractéristiques confirmées par Rolex. Prix de vente non confirmé."},
{id:2,brand:"Patek Philippe",name:"Nautilus",reference:"5811/1G-001",category:"Prestige",price:null,priceLabel:"Prix sur demande",image:null,source:"https://www.patek.com/en/collection/nautilus/5811-1g-001",year:"La collection Nautilus est présentée en 1976.",history:"La Nautilus est connue pour son boîtier inspiré d'un hublot et son bracelet intégré. La référence 5811/1G-001 perpétue cette silhouette en or gris.",movement:"Calibre 26-330 S C, automatique",power:"35 à 45 heures",case:"Or gris, 41 mm",water:"30 mètres",dial:"Bleu",bezel:"Lunette octogonale aux angles adoucis",confidence:"Caractéristiques confirmées par Patek Philippe. Prix de vente non confirmé."},
{id:3,brand:"Audemars Piguet",name:"Royal Oak Selfwinding",reference:"15510ST.OO.1320ST.06",category:"Prestige",price:29400,priceLabel:"29 400 € — prix officiel régional consulté",image:null,source:"https://www.audemarspiguet.com/gb/en/watch-collection/royal-oak/15510ST.OO.1320ST.06",year:"La Royal Oak originale est lancée en 1972.",history:"Conçue par Gérald Genta, la Royal Oak a contribué à redéfinir la montre de sport de luxe en acier. Cette version automatique reprend la lunette octogonale et le bracelet intégré.",movement:"Calibre 4302, automatique",power:"Environ 70 heures",case:"Acier inoxydable, 41 mm ; épaisseur 10,5 mm",water:"50 mètres",dial:"Bleu Nuit, Nuage 50",bezel:"Lunette octogonale en acier",confidence:"Spécifications confirmées. Prix affiché sur une page officielle régionale ; à reconfirmer selon pays et taxes."},
{id:4,brand:"IWC Schaffhausen",name:"Portugieser Chronograph",reference:"IW371605",category:"Classique",price:9400,priceLabel:"9 400 € — prix officiel régional consulté",image:"https://img.iwc.com/product-slideshow-thumbnail-1/8328d942f41efa95b37755a966ebfcf291128017.jpg",source:"https://www.iwc.com/us-en/watches/portugieser/iw371605-portugieser-chronograph",year:"La famille Portugieser remonte à la fin des années 1930.",history:"La Portugieser est née d'une demande pour une montre-bracelet très lisible et précise. Le chronographe contemporain associe cette esthétique épurée à un mouvement mécanique moderne.",movement:"Calibre 69355, automatique",power:"46 heures",case:"Acier inoxydable, 41 mm ; épaisseur 13 mm",water:"3 bar",dial:"Argenté",bezel:"Boîtier rond en acier ; bracelet en cuir bleu",confidence:"Caractéristiques confirmées par IWC. Prix officiel régional consulté ; à reconfirmer selon pays et taxes."},
{id:5,brand:"Breitling",name:"Navitimer B01 Chronograph 43",reference:"AB0138211B1A1",category:"Sport",price:9850,priceLabel:"9 850 € — prix officiel régional consulté",image:null,source:"https://www.breitling.com/re-en/watches/navitimer/navitimer-b01-chronograph-43-my22/AB0138211B1A1/",year:"La Navitimer apparaît en 1952.",history:"Créée pour les besoins des pilotes, la Navitimer se distingue par sa règle à calcul circulaire intégrée à la lunette. Elle est devenue un modèle emblématique de Breitling.",movement:"Manufacture Breitling 01, automatique",power:"Environ 70 heures",case:"Acier inoxydable, 43 mm ; épaisseur 13,69 mm",water:"30 mètres",dial:"Noir",bezel:"Règle à calcul circulaire",confidence:"Caractéristiques confirmées par Breitling. Prix affiché sur une page officielle régionale ; à reconfirmer selon pays et taxes."},
{id:6,brand:"Longines",name:"Spirit Zulu Time",reference:"L3.812.4.63.6",category:"Classique",price:null,priceLabel:"Prix sur demande",image:null,source:"https://www.longines.com/p/watch-longines-spirit-zulu-time-l3-812-4-63-6",year:"Le nom Zulu Time fait référence à l'heure universelle utilisée en aviation.",history:"La Spirit Zulu Time s'inscrit dans l'héritage des montres Longines dédiées aux voyageurs et à l'aviation. Elle permet de lire un second fuseau horaire.",movement:"Mouvement automatique avec fonction GMT",power:"Environ 72 heures",case:"Acier inoxydable, 42 mm",water:"10 bar",dial:"Noir",bezel:"Céramique",confidence:"Caractéristiques confirmées par Longines. Prix de vente non confirmé."}
];
const dbConfig=window.TIME_LUX_DB||{};
const dbReady=!!(dbConfig.url&&dbConfig.anonKey&&!dbConfig.url.includes("YOUR_PROJECT_ID")&&!dbConfig.anonKey.includes("YOUR_SUPABASE"));
async function loadDatabaseProducts(){
 if(!dbReady)return;
 try{
  const response=await fetch(dbConfig.url.replace(/\/$/, "")+"/rest/v1/products?select=id,brand,name,category,price,image,description&is_active=eq.true&order=id",{headers:{apikey:dbConfig.anonKey,Authorization:"Bearer "+dbConfig.anonKey}});
  if(!response.ok)throw new Error("Database products request failed: "+response.status);
  const data=await response.json();
  if(Array.isArray(data)&&data.length){products=data.map(p=>({id:p.id,brand:p.brand,name:p.name,category:p.category,type:p.brand.toUpperCase(),price:Number(p.price),image:p.image,desc:p.description}));renderProducts();}
 }catch(error){console.error(error);document.querySelector("#form-message").textContent="La base de données est configurée mais momentanément inaccessible. Le catalogue local est affiché."}
}

let cart=JSON.parse(localStorage.getItem("timelux-cart")||"[]"),active="Tous";
const euro=n=>new Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR"}).format(n);
function renderProducts(){
 const q=(document.querySelector("#search-input")?.value||"").toLowerCase();
 const list=products.filter(p=>(active==="Tous"||p.category===active)&&(`${p.name} ${p.brand} ${p.category} ${p.reference}`).toLowerCase().includes(q));
 document.querySelector("#product-grid").innerHTML=list.map(p=>`<article class="product-card">
 <button class="product-open" data-detail="${p.id}" aria-label="Voir les détails de ${p.brand} ${p.name}">
 <div class="product-image">${p.image?'<img loading="lazy" src="'+p.image+'" alt="Visuel officiel IWC Portugieser Chronograph">':'<div class="watch-art" aria-hidden="true"><span class="watch-strap"></span><span class="watch-face"><i></i><b></b></span></div>'}<span class="tag">${p.brand}</span></div>
 <div class="product-info"><div class="product-meta">${p.category} · Réf. ${p.reference}</div><h3>${p.name}</h3><div class="product-desc">${p.movement}</div><div class="product-bottom"><span class="price">${p.price===null?p.priceLabel:euro(p.price)}</span><span class="detail-link">DÉTAILS ↗</span></div></div></button></article>`).join("")||'<p class="empty">Aucun produit trouvé.</p>';
}
function openDetails(id){
 const p=products.find(x=>x.id===id);if(!p)return;
 const modal=document.querySelector("#product-modal");
 modal.querySelector("#detail-brand").textContent=p.brand;
 modal.querySelector("#detail-name").textContent=p.name;
 modal.querySelector("#detail-ref").textContent="Référence "+p.reference;
 modal.querySelector("#detail-price").textContent=p.price===null?p.priceLabel:p.priceLabel;
 modal.querySelector("#detail-history").textContent=p.history;
 modal.querySelector("#detail-year").textContent=p.year;
 modal.querySelector("#detail-confidence").textContent=p.confidence;
 modal.querySelector("#detail-specs").innerHTML=[["Mouvement",p.movement],["Réserve de marche",p.power],["Boîtier",p.case],["Étanchéité",p.water],["Cadran",p.dial],["Lunette / détails",p.bezel]].map(([k,v])=>'<div class="spec-row"><span>'+k+'</span><b>'+v+'</b></div>').join("");
 const img=modal.querySelector("#detail-image");
 if(p.image){img.innerHTML='<img src="'+p.image+'" alt="IWC Portugieser Chronograph">'}else{img.innerHTML='<div class="official-visual-note">VISUEL OFFICIEL À CONSULTER<br><small>Ouvrez la fiche de la manufacture pour voir les photos du modèle exact.</small></div>'}
 modal.querySelector("#detail-source").href=p.source;
 modal.querySelector("#detail-source").textContent="CONSULTER LA FICHE OFFICIELLE ↗";
 modal.classList.add("show");
}

