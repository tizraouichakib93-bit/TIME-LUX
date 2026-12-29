// Catalogue éditorial TIME LUX : 100 références de montres mécaniques/quartz traditionnelles.
// Prix indicatifs de démonstration en EUR. Photos d'illustration : vérifier modèle, authenticité,
// disponibilité, prix et droits d'utilisation des visuels avant toute vente réelle.
const catalog = [
["Rolex",["Submariner Date","Datejust 41","Day-Date 40","GMT-Master II","Oyster Perpetual 41","Cosmograph Daytona","Explorer 40","Yacht-Master 40","Sea-Dweller","Lady-Datejust"],8500,950,"Homme"],
["Patek Philippe",["Nautilus","Aquanaut","Calatrava","Complications Annual Calendar","Grand Complications Perpetual Calendar","Golden Ellipse","Twenty~4","Cubitus","Gondolo","World Time"],18000,4200,"Classique"],
["Audemars Piguet",["Royal Oak Selfwinding","Royal Oak Chronograph","Royal Oak Offshore","Code 11.59","Royal Oak Perpetual Calendar","Royal Oak Jumbo","Royal Oak Concept","Royal Oak Dual Time","Royal Oak Tourbillon","Royal Oak Mini"],14000,2600,"Homme"],
["Omega",["Speedmaster Moonwatch","Seamaster Diver 300M","Aqua Terra 150M","Constellation","De Ville Prestige","Planet Ocean","Seamaster 300","Speedmaster 38","De Ville Trésor","Railmaster"],3200,420,"Classique"],
["Cartier",["Santos de Cartier","Tank Française","Ballon Bleu","Panthère de Cartier","Tank Must","Pasha de Cartier","Santos-Dumont","Baignoire","Ronde Must","Clé de Cartier"],2800,350,"Femme"],
["TAG Heuer",["Carrera Chronograph","Monaco Chronograph","Aquaracer Professional 300","Formula 1","Autavia","Carrera Glassbox","Carrera Date","Link","Monza","Aquaracer GMT"],1900,240,"Sport"],
["Tudor",["Black Bay 58","Pelagos 39","Black Bay Chrono","Ranger","Royal","1926","Black Bay GMT","Black Bay Pro","Clair de Rose","Pelagos FXD"],2600,260,"Homme"],
["Breitling",["Navitimer B01 Chronograph","Superocean Heritage","Chronomat","Premier B09 Chronograph","Avenger","Top Time","Superocean","Endurance Pro (quartz)","Navitimer Automatic","Classic AVI"],3900,480,"Sport"],
["IWC Schaffhausen",["Pilot's Watch Mark XX","Portugieser Chronograph","Portofino Automatic","Big Pilot's Watch","Ingenieur Automatic","Pilot's Watch Chronograph","Portugieser Automatic","Aquatimer","Da Vinci Automatic","Pilot's Watch UTC"],4200,650,"Homme"],
["Longines",["Master Collection","Spirit Zulu Time","HydroConquest","DolceVita","Legend Diver","Conquest","Flagship Heritage","PrimaLuna","Spirit 37","Présence"],1400,180,"Classique"]
];
const photoSet=[
"https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=800&q=85",
"https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=85",
"https://images.unsplash.com/photo-1533139502658-0198f920d8e8?auto=format&fit=crop&w=800&q=85",
"https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=800&q=85",
"https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=85",
"https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?auto=format&fit=crop&w=800&q=85",
"https://images.unsplash.com/photo-1508057198894-247b23fe5ade?auto=format&fit=crop&w=800&q=85",
"https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=85",
"https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=800&q=85",
"https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=85"
];
let products=catalog.flatMap(([brand,models,base,step,group],bi)=>models.map((model,mi)=>({
id:bi*10+mi+1,brand,name:model,category:mi%4===0?"Femme":mi%4===1?"Homme":group,
type:brand.toUpperCase(),price:base+step*mi,image:photoSet[(bi*3+mi)%photoSet.length],
desc:"Montre traditionnelle · "+(mi%2?"Mouvement automatique":"Finition horlogère soignée")+" · Référence à confirmer"
})));
const dbConfig=window.TIME_LUX_DB||{};
const dbReady=!!(dbConfig.url&&dbConfig.anonKey&&!dbConfig.url.includes("YOUR_PROJECT_ID")&&!dbConfig.anonKey.includes("YOUR_SUPABASE"));
async function loadDatabaseProducts(){
 if(!dbReady)return;
 try{
  const response=await fetch(dbConfig.url.replace(/\\/$/, "")+"/rest/v1/products?select=id,brand,name,category,price,image,description&is_active=eq.true&order=id",{headers:{apikey:dbConfig.anonKey,Authorization:"Bearer "+dbConfig.anonKey}});
  if(!response.ok)throw new Error("Database products request failed: "+response.status);
  const data=await response.json();
  if(Array.isArray(data)&&data.length){products=data.map(p=>({id:p.id,brand:p.brand,name:p.name,category:p.category,type:p.brand.toUpperCase(),price:Number(p.price),image:p.image,desc:p.description}));renderProducts();}
 }catch(error){console.error(error);document.querySelector("#form-message").textContent="La base de données est configurée mais momentanément inaccessible. Le catalogue local est affiché."}
}

let cart=JSON.parse(localStorage.getItem("timelux-cart")||"[]"),active="Tous";
const euro=n=>new Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR"}).format(n);
function renderProducts(){
 const q=(document.querySelector("#search-input")?.value||"").toLowerCase();
 const list=products.filter(p=>(active==="Tous"||p.category===active)&&(`${p.name} ${p.brand} ${p.category} ${p.desc}`).toLowerCase().includes(q));
 document.querySelector("#product-grid").innerHTML=list.map(p=>`<article class="product-card"><div class="product-image"><span class="tag">${p.brand}</span><img loading="lazy" src="${p.image}" alt="Illustration de montre ${p.brand} ${p.name}"></div><div class="product-info"><div class="product-meta">${p.category} · ${p.brand}</div><h3>${p.name}</h3><div class="product-desc">${p.desc}</div><div class="product-bottom"><span class="price">${euro(p.price)}</span><button class="add-btn" data-add="${p.id}">AJOUTER +</button></div></div></article>`).join("")||'<p class="empty">Aucun produit trouvé.</p>';
}
function save(){localStorage.setItem("timelux-cart",JSON.stringify(cart));renderCart()}
function renderCart(){
 let count=cart.reduce((s,x)=>s+x.qty,0),total=cart.reduce((s,x)=>s+x.qty*(products.find(p=>p.id===x.id)?.price||0),0);
 document.querySelector("#cart-count").textContent=count;document.querySelector("#cart-total").textContent=euro(total);
 document.querySelector("#cart-items").innerHTML=cart.length?cart.map(x=>{let p=products.find(z=>z.id===x.id);if(!p)return "";return `<div class="cart-line"><img src="${p.image}" alt=""><div><h4>${p.brand} · ${p.name}</h4><small>${euro(p.price)}</small><div class="qty"><button data-qty="${p.id}" data-delta="-1">−</button>${x.qty}<button data-qty="${p.id}" data-delta="1">+</button></div></div><b>${euro(p.price*x.qty)}</b></div>`}).join(""):'<div class="empty">Votre panier est encore vide.</div>';
}
document.addEventListener("click",e=>{
 let a=e.target.closest("[data-add]");if(a){let id=+a.dataset.add,x=cart.find(z=>z.id===id);x?x.qty++:cart.push({id,qty:1});save();openCart()}
 let q=e.target.closest("[data-qty]");if(q){let x=cart.find(z=>z.id===+q.dataset.qty);if(x){x.qty+=+q.dataset.delta;if(x.qty<=0)cart=cart.filter(z=>z!==x);save()}}
});
document.querySelector("#filters").addEventListener("click",e=>{let b=e.target.closest("[data-category]");if(!b)return;active=b.dataset.category;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));renderProducts()});
document.querySelector("#search-input").addEventListener("input",renderProducts);
const drawer=document.querySelector("#cart-drawer"),overlay=document.querySelector("#overlay");
function openCart(){drawer.classList.add("open");overlay.classList.add("show")}function closeCart(){drawer.classList.remove("open");overlay.classList.remove("show")}
document.querySelector("#cart-open").onclick=openCart;document.querySelector("#cart-close").onclick=closeCart;overlay.onclick=closeCart;
document.querySelector("#checkout").onclick=()=>{if(!cart.length)return;document.querySelector("#checkout-modal").classList.add("show");closeCart()};
document.querySelector("#modal-close").onclick=()=>document.querySelector("#checkout-modal").classList.remove("show");
document.querySelector("#checkout-form").addEventListener("submit",async e=>{e.preventDefault();let data=Object.fromEntries(new FormData(e.target));const message=document.querySelector("#form-message");if(dbReady){try{const response=await fetch(dbConfig.url.replace(/\\/$/,"")+"/rest/v1/rpc/place_order",{method:"POST",headers:{apikey:dbConfig.anonKey,Authorization:"Bearer "+dbConfig.anonKey,"Content-Type":"application/json"},body:JSON.stringify({p_customer:data,p_items:cart.map(x=>({id:x.id,qty:x.qty}))})});const result=await response.json();if(!response.ok)throw new Error(result.message||"Database order failed");message.textContent="Votre demande a été enregistrée dans la base de données. Référence : "+result.order_id+". Total estimé : "+euro(Number(result.total))+". Aucun paiement n’a été effectué.";cart=[];save();e.target.reset()}catch(error){console.error(error);message.textContent="Échec de l’enregistrement. Votre panier est conservé. "+error.message}}else{let order={customer:data,items:cart.map(x=>({...x,product:products.find(p=>p.id===x.id)})),total:cart.reduce((s,x)=>s+x.qty*(products.find(p=>p.id===x.id)?.price||0),0),created:new Date().toISOString()};let orders=JSON.parse(localStorage.getItem("timelux-demo-orders")||"[]");orders.push(order);localStorage.setItem("timelux-demo-orders",JSON.stringify(orders));message.textContent="الوضع التجريبي: لم تُحفظ الطلبية في قاعدة بيانات بعد. اربط Supabase لإتمام التفعيل.";cart=[];save();e.target.reset()}});
document.querySelector("#menu-toggle").onclick=()=>{let n=document.querySelector("nav");n.style.display=n.style.display==="flex"?"none":"flex"};
document.querySelector("#search-toggle").onclick=()=>{document.querySelector("#search-row").scrollIntoView({behavior:"smooth"});document.querySelector("#search-input").focus()};
renderProducts();renderCart();loadDatabaseProducts();
