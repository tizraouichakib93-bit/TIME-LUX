// TIME LUX — 30 fiches horlogères illustrées. Les prix non contractuels sont des estimations éditoriales.
// Seules les références 3 à 5 restent commandables : leur prix est déjà validé côté base de données.
import { products } from "./src/domain/catalog/products.js";
import { loadCart as loadStoredCart, saveCart as persistCart } from "./src/infrastructure/browser/cart-storage.js";
import { createOrderGateway } from "./src/infrastructure/http/order-gateway.js";
import { submitOrder } from "./src/application/checkout/submit-order.js";

const dbConfig=window.TIME_LUX_DB||{};
const dbReady=!!(dbConfig.url&&dbConfig.anonKey&&!dbConfig.url.includes("YOUR_PROJECT_ID")&&!dbConfig.anonKey.includes("YOUR_SUPABASE"));
const orderGateway=createOrderGateway({baseUrl:dbConfig.url,anonKey:dbConfig.anonKey});
let browserStorage=null;
try{browserStorage=window.localStorage}catch{ /* Storage may be disabled by browser policy. */ }
let turnstileToken="",turnstileWidgetId=null;
let cart=loadStoredCart(browserStorage,products),active="Tous",activeBrand="Toutes",sortMode="featured",currentPage=1;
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
function save(){persistCart(browserStorage,cart);renderCart()}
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
 const payload={customer:data,items:cart.map(x=>({id:x.id,qty:x.qty})),turnstileToken};
 try{
  const submission=await submitOrder(payload,orderGateway);
  if(!submission.ok){message.textContent=submission.message;return;}
  const result=submission.result;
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
