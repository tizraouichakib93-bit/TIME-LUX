(() => {
  "use strict";
  const config=window.TIME_LUX_DB||{}, key="timelux-admin-session-v1";
  const root=document.getElementById("auth-modal"), openBtn=document.getElementById("auth-open");
  const closeBtn=document.getElementById("auth-close"), form=document.getElementById("auth-form");
  const email=document.getElementById("auth-email"), password=document.getElementById("auth-password");
  const message=document.getElementById("auth-message"), account=document.getElementById("auth-account");
  const host=document.getElementById("admin-orders"), logoutBtn=document.getElementById("auth-signout");
  if(!root||!openBtn||!closeBtn||!form) return;
  let session=null,busy=false;
  const base=()=>String(config.url||"").replace(/\/$/,"");
  const ready=()=>/^https:\/\/[a-z0-9.-]+\.supabase\.co$/i.test(base())&&typeof config.anonKey==="string"&&config.anonKey.length>20&&!config.anonKey.includes("YOUR_SUPABASE");
  const say=(value,error=false)=>{message.textContent=value;message.dataset.state=error?"error":"ok";};
  const renderOut=()=>{account.hidden=true;form.hidden=false;host.replaceChildren();openBtn.textContent="ESPACE ADMIN";};
  function clear(){session=null;try{sessionStorage.removeItem(key);}catch{}renderOut();}
  function loadStored(){try{const s=JSON.parse(sessionStorage.getItem(key)||"null");return s&&typeof s.access_token==="string"&&typeof s.user?.id==="string"&&Number.isFinite(s.expires_at)&&s.expires_at*1000>Date.now()?s:null;}catch{return null;}}
  function store(s){session=s;try{sessionStorage.setItem(key,JSON.stringify(s));}catch{}}
  async function api(path,options={},token=config.anonKey){
    const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),10000);
    try{const res=await fetch(base()+path,{...options,signal:ctl.signal,headers:{apikey:config.anonKey,Authorization:"Bearer "+token,"Content-Type":"application/json",...(options.headers||{})}});
      let data=null;try{data=await res.json();}catch{}if(!res.ok)throw new Error("Supabase request rejected");return data;
    }finally{clearTimeout(timer);}
  }
  async function loadAdmin(){
    const member=await api("/rest/v1/admin_users?select=user_id&user_id=eq."+encodeURIComponent(session.user.id),{},session.access_token);
    if(!Array.isArray(member)||member.length!==1){clear();say("Ce compte ne dispose pas des droits administrateur.",true);return;}
    form.hidden=true;account.hidden=false;openBtn.textContent="ADMIN · "+(session.user.email||"CONNECTÉ");
    const orders=await api("/rest/v1/orders?select=id,customer_name,email,country,total,status,created_at&order=created_at.desc&limit=50",{},session.access_token);
    const table=document.createElement("table");table.className="admin-orders-table";
    const head=document.createElement("thead"),hr=document.createElement("tr");
    ["Commande","Client","E-mail","Pays","Total","Statut","Date"].forEach(v=>{const th=document.createElement("th");th.scope="col";th.textContent=v;hr.append(th);});head.append(hr);
    const body=document.createElement("tbody");
    orders.forEach(o=>{const tr=document.createElement("tr");[String(o.id).slice(0,8),o.customer_name,o.email,o.country,new Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR"}).format(Number(o.total)),o.status,new Date(o.created_at).toLocaleString("fr-FR")].forEach(v=>{const td=document.createElement("td");td.textContent=v==null?"—":String(v);tr.append(td);});body.append(tr);});
    table.append(head,body);host.replaceChildren(table);if(!orders.length)say("Aucune commande pour le moment.");
  }
  async function signIn(e){
    e.preventDefault();if(busy)return;
    if(!ready()){say("Configuration Supabase incomplète : ajoutez la clé publique anon dans supabase-config.js.",true);return;}
    const mail=email.value.trim().toLowerCase(),secret=password.value;
    if(!mail||!secret||secret.length>256){say("Vérifiez l’e-mail et le mot de passe.",true);return;}
    busy=true;const submit=form.querySelector('button[type="submit"]');submit.disabled=true;submit.textContent="Connexion…";say("Vérification des identifiants…");
    try{const result=await api("/auth/v1/token?grant_type=password",{method:"POST",body:JSON.stringify({email:mail,password:secret})});
      if(!result?.access_token||!result?.user?.id||!Number.isFinite(result.expires_in))throw new Error("Invalid session");
      store({access_token:result.access_token,refresh_token:result.refresh_token,expires_at:Math.floor(Date.now()/1000)+result.expires_in,user:{id:result.user.id,email:result.user.email}});
      password.value="";await loadAdmin();if(session)say("Connexion administrateur réussie.");
    }catch{clear();say("Connexion impossible. Vérifiez les identifiants, la configuration et les droits administrateur.",true);}
    finally{busy=false;submit.disabled=false;submit.textContent="Se connecter";}
  }
  async function signOut(){const old=session;clear();if(old?.access_token&&ready())try{await api("/auth/v1/logout",{method:"POST"},old.access_token);}catch{}say("Session fermée.");}
  openBtn.addEventListener("click",()=>{root.classList.add("show");root.setAttribute("aria-hidden","false");(session?logoutBtn:email).focus();});
  closeBtn.addEventListener("click",()=>{root.classList.remove("show");root.setAttribute("aria-hidden","true");say("");});
  root.addEventListener("click",e=>{if(e.target===root)closeBtn.click();});
  form.addEventListener("submit",signIn);logoutBtn.addEventListener("click",signOut);
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&root.classList.contains("show"))closeBtn.click();});
  session=loadStored();if(session&&ready())loadAdmin().then(()=>{if(session)say("Session administrateur restaurée.");}).catch(clear);else clear();
  window.TIME_LUX_AUTH=Object.freeze({open:()=>openBtn.click(),signOut});
})();