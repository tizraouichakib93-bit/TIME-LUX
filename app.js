// TIME LUX — sélection initiale de six références documentées auprès des manufactures.
const products = [
{id:1,brand:"Rolex",name:"Submariner Date",reference:"126610LN",category:"Sport",price:null,priceLabel:"Prix sur demande",image:"https://media.rolex.com/image/upload/q_auto/f_auto/t_v7-cover-majesty-landscape/c_limit%2Cw_1920/v1/a677b2c664f6/catalogue/2026/upright-c/m126610ln-0001",source:"https://www.rolex.com/watches/submariner/m126610ln-0001",year:"La collection Submariner est lancée en 1953.",history:"La Submariner est l'une des montres de plongée emblématiques de Rolex. Cette référence moderne reprend les codes historiques de la collection.",movement:"Calibre 3235, mécanique à remontage automatique",power:"Environ 70 heures",case:"Oystersteel, 41 mm",water:"300 mètres",dial:"Cadran noir",bezel:"Lunette tournante unidirectionnelle avec insert Cerachrom noir",confidence:"Caractéristiques confirmées par Rolex. Prix de vente non confirmé."},
{id:2,brand:"Patek Philippe",name:"Nautilus",reference:"5811/1G-001",category:"Prestige",price:null,priceLabel:"Prix sur demande",image:"https://patek-res.cloudinary.com/media/4827/51887",source:"https://www.patek.com/en/collection/nautilus/5811-1g-001",year:"La collection Nautilus est présentée en 1976.",history:"La Nautilus est connue pour son boîtier inspiré d'un hublot et son bracelet intégré. La référence 5811/1G-001 perpétue cette silhouette en or gris.",movement:"Calibre 26-330 S C, automatique",power:"35 à 45 heures",case:"Or gris, 41 mm",water:"30 mètres",dial:"Bleu",bezel:"Lunette octogonale aux angles adoucis",confidence:"Caractéristiques confirmées par Patek Philippe. Prix de vente non confirmé."},
{id:3,brand:"Audemars Piguet",name:"Royal Oak Selfwinding",reference:"15510ST.OO.1320ST.06",category:"Prestige",price:29400,priceLabel:"29 400 € — prix officiel régional consulté",image:"https://dynamicmedia.audemarspiguet.com/is/image/audemarspiguet/watch-936?dpr=off&fmt=avif-alpha&size=548%2C0",source:"https://www.audemarspiguet.com/gb/en/watch-collection/royal-oak/15510ST.OO.1320ST.06",year:"La Royal Oak originale est lancée en 1972.",history:"Conçue par Gérald Genta, la Royal Oak a contribué à redéfinir la montre de sport de luxe en acier. Cette version automatique reprend la lunette octogonale et le bracelet intégré.",movement:"Calibre 4302, automatique",power:"Environ 70 heures",case:"Acier inoxydable, 41 mm ; épaisseur 10,5 mm",water:"50 mètres",dial:"Bleu Nuit, Nuage 50",bezel:"Lunette octogonale en acier",confidence:"Spécifications confirmées. Prix affiché sur une page officielle régionale ; à reconfirmer selon pays et taxes."},
{id:4,brand:"IWC Schaffhausen",name:"Portugieser Chronograph",reference:"IW371605",category:"Classique",price:9400,priceLabel:"9 400 € — prix officiel régional consulté",image:"https://img.iwc.com/product-slideshow-thumbnail-1/8328d942f41efa95b37755a966ebfcf291128017.jpg",source:"https://www.iwc.com/us-en/watches/portugieser/iw371605-portugieser-chronograph",year:"La famille Portugieser remonte à la fin des années 1930.",history:"La Portugieser est née d'une demande pour une montre-bracelet très lisible et précise. Le chronographe contemporain associe cette esthétique épurée à un mouvement mécanique moderne.",movement:"Calibre 69355, automatique",power:"46 heures",case:"Acier inoxydable, 41 mm ; épaisseur 13 mm",water:"3 bar",dial:"Argenté",bezel:"Boîtier rond en acier ; bracelet en cuir bleu",confidence:"Caractéristiques confirmées par IWC. Prix officiel régional consulté ; à reconfirmer selon pays et taxes."},
{id:5,brand:"Breitling",name:"Navitimer B01 Chronograph 43",reference:"AB0138211B1A1",category:"Sport",price:9850,priceLabel:"9 850 € — prix officiel régional consulté",image:null,source:"https://www.breitling.com/re-en/watches/navitimer/navitimer-b01-chronograph-43-my22/AB0138211B1A1/",year:"La Navitimer apparaît en 1952.",history:"Créée pour les besoins des pilotes, la Navitimer se distingue par sa règle à calcul circulaire intégrée à la lunette. Elle est devenue un modèle emblématique de Breitling.",movement:"Manufacture Breitling 01, automatique",power:"Environ 70 heures",case:"Acier inoxydable, 43 mm ; épaisseur 13,69 mm",water:"30 mètres",dial:"Noir",bezel:"Règle à calcul circulaire",confidence:"Caractéristiques confirmées par Breitling. Prix affiché sur une page officielle régionale ; à reconfirmer selon pays et taxes."},
{id:6,brand:"Longines",name:"Spirit Zulu Time",reference:"L3.812.4.63.6",category:"Classique",price:null,priceLabel:"Prix sur demande",image:"https://api.ecom.longines.com/media/catalog/product/w/a/watch-collection-longines-spirit-zulu-time-l3-812-4-63-6-7e1ea6-hero.png?w=1600",source:"https://www.longines.com/p/watch-longines-spirit-zulu-time-l3-812-4-63-6",year:"Le nom Zulu Time fait référence à l'heure universelle utilisée en aviation.",history:"La Spirit Zulu Time s'inscrit dans l'héritage des montres Longines dédiées aux voyageurs et à l'aviation. Elle permet de lire un second fuseau horaire.",movement:"Mouvement automatique avec fonction GMT",power:"Environ 72 heures",case:"Acier inoxydable, 42 mm",water:"10 bar",dial:"Noir",bezel:"Céramique",confidence:"Caractéristiques confirmées par Longines. Prix de vente non confirmé."}
];
const dbConfig=window.TIME_LUX_DB||{};
function sanitizeHTML(markup){
 if(!window.DOMPurify||typeof window.DOMPurify.sanitize!=="function") throw new Error("DOMPurify indisponible : rendu dynamique bloqué.");
 return window.DOMPurify.sanitize(String(markup),{USE_PROFILES:{html:true},FORBID_TAGS:["style","iframe","object","embed","form"],FORBID_ATTR:["style"],ALLOW_DATA_ATTR:false});
}
const dbReady=!!(dbConfig.url&&dbConfig.anonKey&&!dbConfig.url.includes("YOUR_PROJECT_ID")&&!dbConfig.anonKey.includes("YOUR_SUPABASE"));
let turnstileToken="",turnstileWidgetId=null;
function loadCart(){
 try{
  const raw=JSON.parse(localStorage.getItem("timelux-cart-v2")||"[]");
  if(!Array.isArray(raw))return [];
  const clean=[];
  for(const entry of raw){
   if(!entry||!Number.isSafeInteger(entry.id)||!Number.isSafeInteger(entry.qty))continue;
   const product=products.find(p=>p.id===entry.id&&Number.isFinite(p.price)&&p.price>0);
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
function renderProducts(){
 const q=(document.querySelector("#search-input")?.value||"").trim().toLowerCase();
 let list=products.filter(p=>(active==="Tous"||p.category===active||(active==="Classiques"&&p.category==="Classique"))&&(activeBrand==="Toutes"||p.brand===activeBrand)&&(`${p.name} ${p.brand} ${p.category} ${p.reference}`).toLowerCase().includes(q));
 if(sortMode==="price-asc")list.sort((a,b)=>(a.price??Infinity)-(b.price??Infinity));
 if(sortMode==="price-desc")list.sort((a,b)=>(b.price??-Infinity)-(a.price??-Infinity));
 if(sortMode==="name")list.sort((a,b)=>a.name.localeCompare(b.name,"fr"));
 const pages=Math.max(1,Math.ceil(list.length/PAGE_SIZE));currentPage=Math.min(currentPage,pages);
 const shown=list.slice((currentPage-1)*PAGE_SIZE,currentPage*PAGE_SIZE);
 document.querySelector("#catalogue-count").textContent=list.length+" référence"+(list.length>1?"s":"")+" · page "+currentPage+" / "+pages;
 document.querySelector("#product-grid").innerHTML=sanitizeHTML(shown.map(p=>`<article class="product-card"><button class="product-open" data-detail="${p.id}" aria-label="Voir les détails de ${p.brand} ${p.name}"><div class="product-image">${p.image?'<img loading="lazy" src="'+p.image+'" alt="Photographie réelle de '+p.brand+' '+p.name+'">':'<div class="reference-art"><span>TIME LUX · ARCHIVE</span><b>'+p.brand+'</b><small>RÉF. '+p.reference+'</small><em>IMAGE OFFICIELLE À CONSULTER CHEZ LA MANUFACTURE</em></div>'}<span class="tag">${p.brand}</span></div><div class="product-info"><div class="product-meta">${p.category} · Réf. ${p.reference}</div><h3>${p.name}</h3><div class="product-desc">${p.movement}</div><div class="product-bottom"><span class="price">${p.price===null?p.priceLabel:euro(p.price)}</span><span class="detail-link">DÉTAILS ↗</span></div></div></button></article>`).join("")||'<p class="empty">Aucune montre ne correspond à votre recherche.</p>');
 document.querySelector("#pagination").innerHTML=sanitizeHTML(pages>1?`<button data-page="${currentPage-1}" ${currentPage===1?"disabled":""}>← Précédent</button><span>Page ${currentPage} sur ${pages}</span><button data-page="${currentPage+1}" ${currentPage===pages?"disabled":""}>Suivant →</button>`:"");
}
function populateBrandFilter(){
 const select=document.querySelector("#brand-filter"),brands=[...new Set(products.map(p=>p.brand))].sort((a,b)=>a.localeCompare(b,"fr"));
 select.innerHTML=sanitizeHTML('<option value="Toutes">Toutes les maisons</option>'+brands.map(b=>'<option value="'+b.replace(/"/g,'&quot;')+'">'+b+'</option>').join(""));
}
function openDetails(id){
 const p=products.find(x=>x.id===id);if(!p)return;
 const modal=document.querySelector("#product-modal");
 modal.querySelector("#detail-brand").textContent=p.brand;
 modal.querySelector("#detail-name").textContent=p.name;
 modal.querySelector("#detail-ref").textContent="Référence "+p.reference;
 modal.querySelector("#detail-price").textContent=p.priceLabel;
 modal.querySelector("#detail-history").textContent=p.history;
 modal.querySelector("#detail-year").textContent=p.year;
 modal.querySelector("#detail-confidence").textContent=p.confidence;
 modal.querySelector("#detail-specs").innerHTML=sanitizeHTML([["Mouvement",p.movement],["Réserve de marche",p.power],["Boîtier",p.case],["Étanchéité",p.water],["Cadran",p.dial],["Lunette / détails",p.bezel]].map(([k,v])=>'<div class="spec-row"><span>'+k+'</span><b>'+v+'</b></div>').join(""));
 const img=modal.querySelector("#detail-image");
 img.innerHTML=sanitizeHTML(p.image?'<img src="'+p.image+'" alt="Photographie de la montre">':'<div class="official-visual-note">PHOTOGRAPHIES DU MODÈLE<br><small>Consultez la galerie officielle de la manufacture pour voir les vues exactes de cette référence. Aucun visuel générique n’est présenté comme une photographie du modèle.</small></div>');
 const add=modal.querySelector("#detail-add");add.hidden=p.price===null;add.dataset.add=String(p.id);
 modal.querySelector("#detail-source").href=p.source;
 modal.classList.add("show");
}
function save(){try{localStorage.setItem("timelux-cart-v2",JSON.stringify(cart))}catch{}renderCart()}
function renderCart(){
 const count=cart.reduce((s,x)=>s+x.qty,0),total=cart.reduce((s,x)=>s+x.qty*(products.find(p=>p.id===x.id)?.price||0),0);
 document.querySelector("#cart-count").textContent=count;
 document.querySelector("#cart-total").textContent=euro(total);
 document.querySelector("#cart-items").innerHTML=sanitizeHTML(cart.length?cart.map(x=>{const p=products.find(z=>z.id===x.id);if(!p)return "";return '<div class="cart-line"><div><h4>'+p.brand+' · '+p.name+'</h4><small>'+euro(p.price)+'</small><div class="qty"><button data-qty="'+p.id+'" data-delta="-1">−</button>'+x.qty+'<button data-qty="'+p.id+'" data-delta="1">+</button></div></div><b>'+euro(p.price*x.qty)+'</b></div>'}).join(""):'<div class="empty">Votre panier est encore vide.</div>');
}
document.addEventListener("click",e=>{
 const detail=e.target.closest("[data-detail]");if(detail){openDetails(+detail.dataset.detail);return;}
 const add=e.target.closest("[data-add]");if(add){const id=+add.dataset.add,p=products.find(x=>x.id===id);if(!p||!Number.isFinite(p.price)||p.price<=0)return;const item=cart.find(x=>x.id===id);if(item){if(item.qty>=5)return;item.qty+=1}else cart.push({id,qty:1});save();document.querySelector("#product-modal").classList.remove("show");openCart();return;}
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
document.querySelector("#checkout").onclick=()=>{if(!cart.length)return;document.querySelector("#checkout-modal").classList.add("show");closeCart();const message=document.querySelector("#form-message");if(!dbReady||!dbConfig.turnstileSiteKey){message.textContent="Commandes désactivées : la configuration Supabase et la clé publique Turnstile sont nécessaires.";return;}if(!window.turnstile){message.textContent="Le contrôle anti-robot est indisponible. Réessayez plus tard.";return;}if(turnstileWidgetId===null){turnstileWidgetId=window.turnstile.render("#turnstile-container",{sitekey:dbConfig.turnstileSiteKey,callback:token=>{turnstileToken=token;message.textContent="Vérification anti-robot effectuée.";},"expired-callback":()=>{turnstileToken="";message.textContent="La vérification a expiré. Recommencez.";},"error-callback":()=>{turnstileToken="";message.textContent="Échec du contrôle anti-robot."}});}};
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
  cart=[];save();e.target.reset();turnstileToken="";if(turnstileWidgetId!==null)window.turnstile?.reset(turnstileWidgetId);
 }catch{
  message.textContent="Échec de l’enregistrement ou délai dépassé. Votre panier est conservé. Réessayez plus tard.";
 }finally{submitButton.disabled=false;}
});
document.querySelector("#menu-toggle").onclick=()=>{const n=document.querySelector("nav");n.style.display=n.style.display==="flex"?"none":"flex"};
document.querySelector("#search-toggle").onclick=()=>{document.querySelector("#search-row").scrollIntoView({behavior:"smooth"});document.querySelector("#search-input").focus()};
populateBrandFilter();renderProducts();renderCart();
