// Startseite: Wetter Wangen an der Aare, Karten, Webcams und alles, was wir gemeinsam ausgewählt haben
(function(){
 const root=document.getElementById("pg-start");if(!root||!window.WX)return;
 const WX=window.WX,esc=WX.esc;
 const KM="events-wangen-murten-marks",KH="events-wangen-hike-marks",KT="events-wangen-trip-sel",KP="events-wangen-partner",KN="events-wangen-me",LINK="https://heinigeredu.github.io/eventsplaner/";
 const ld=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
 const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
 const myName=()=>localStorage.getItem(KN)||(window.gastName&&window.gastName())||"";
 const fdate=s=>new Date(s+"T12:00").toLocaleDateString("de-CH",{weekday:"short",day:"numeric",month:"short"});
 const fr=(a,b)=>a===b?fdate(a):fdate(a)+" – "+fdate(b);
 let mapKind=localStorage.getItem("events-wangen-karten-sel")||"radar";
 // ---------- Gemeinsame Pläne ----------
 function collect(){
  const me=ld(KM,{}),pa=ld(KP,null),out={};
  for(const k in me){const o=me[k];if(!o||!o.snap)continue;out[k]={snap:o.snap,me:{w:o.w,p:o.p},pa:null}}
  if(pa&&pa.m)for(const k in pa.m){const o=pa.m[k];if(!o||!o.snap)continue;(out[k]=out[k]||{snap:o.snap,me:null,pa:null}).pa={w:o.w,p:o.p}}
  const t=today();return Object.entries(out).map(([k,v])=>Object.assign({key:k},v)).filter(e=>(e.snap.d2||e.snap.d1)>=t).sort((a,b)=>a.snap.d1.localeCompare(b.snap.d1))}
 function who(e,pn){const r=[];const f=(m,n)=>{if(!m)return;if(m.p)r.push('<span class="sb p">✅ '+esc(n)+'</span>');else if(m.w)r.push('<span class="sb w">⭐ '+esc(n)+'</span>')};f(e.me,myName()||"Ich");f(e.pa,pn);return r.join("")}
 function evItem(e,pn){const s=e.snap,u=s.src&&s.src[0]&&s.src[0].u;
  return '<div class="si"><div class="sd"><b>'+esc(new Date(s.d1+"T12:00").getDate())+'</b><small>'+esc(new Date(s.d1+"T12:00").toLocaleDateString("de-CH",{month:"short"}))+'</small></div><div class="sm"><div class="st">'+(u?'<a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(s.title)+'</a>':esc(s.title))+'</div><div class="ss">'+esc(fr(s.d1,s.d2||s.d1))+(s.t1?" · "+esc(s.t1):"")+" · "+esc(s.place||"")+'</div><div>'+who(e,pn)+'</div></div></div>'}
 function hikeList(){const M=ld(KH,{}),pa=ld(KP,null),PM=(pa&&pa.h)||{},H=(window.HIKES||[]),by={};H.forEach(h=>by[h.u]=h);const own=ld("events-wangen-hike-own",[]);own.forEach(h=>by[h.u]=h);
  const ok=o=>o&&(o.w||o.p)&&!o.g;
  return Array.from(new Set(Object.keys(M).concat(Object.keys(PM)))).filter(u=>ok(M[u])||ok(PM[u])).map(u=>({u,h:by[u],f:ok(M[u])?M[u]:null,pf:ok(PM[u])?PM[u]:null})).filter(x=>x.h)}
 function hikeItem(x,pn){const h=x.h,ch=(f,n)=>f?(f.p?'<span class="sb p">📅 '+esc(n)+'</span>':'<span class="sb w">⭐ '+esc(n)+'</span>'):"";return '<div class="si"><div class="sd">🥾</div><div class="sm"><div class="st"><a href="'+esc(h.u)+'" target="_blank" rel="noopener">'+esc(h.t)+'</a></div><div class="ss">'+esc(h.k||"")+(h.km?" · "+h.km+" km":"")+(h.h?" · "+esc(h.h)+" h":"")+(h.d!=null?" · "+h.d+" km entfernt":"")+'</div><div>'+ch(x.f,myName()||"Ich")+ch(x.pf,pn||"Partner")+'</div></div></div>'}
 // ---------- Teilen ----------
 async function pack(obj){const s=JSON.stringify(obj);let b;if(window.CompressionStream){const cs=new Blob([s]).stream().pipeThrough(new CompressionStream("deflate-raw"));b=new Uint8Array(await new Response(cs).arrayBuffer());return "z"+b64(b)}return "t"+b64(new TextEncoder().encode(s))}
 async function unpack(t){const k=t[0],b=unb(t.slice(1));if(k==="z"){const ds=new Blob([b]).stream().pipeThrough(new DecompressionStream("deflate-raw"));return JSON.parse(await new Response(ds).text())}return JSON.parse(new TextDecoder().decode(b))}
 const b64=b=>{let s="";for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode.apply(null,b.subarray(i,i+8192));return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
 const unb=s=>{s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";return Uint8Array.from(atob(s),c=>c.charCodeAt(0))};
 function snapshot(){const me=ld(KM,{}),m={};for(const k in me){const o=me[k];if(!o||!o.snap||!(o.w||o.p))continue;const s=o.snap;m[k]={w:o.w,p:o.p,snap:{title:s.title,place:s.place,d1:s.d1,d2:s.d2,t1:s.t1,cat:s.cat,src:(s.src||[]).slice(0,1)}}}
  const hm=ld(KH,{}),h={};for(const u in hm){const o=hm[u];if(o&&(o.w||o.p||o.g))h[u]={w:o.w,p:o.p,g:o.g}}
  return {v:1,n:myName()||"Ich",ts:Date.now(),m,h,f:ld(KT,{})}}
 async function shareLink(){const p=await pack(snapshot());return LINK+"#teilen="+p}
 async function importHash(){const h=location.hash;if(!h.startsWith("#teilen="))return false;
  try{const d=await unpack(h.slice(8));if(d&&d.m){localStorage.setItem(KP,JSON.stringify(d));history.replaceState(null,"",location.pathname+location.search+"#start");window.dispatchEvent(new HashChangeEvent("hashchange"));setTimeout(()=>toast("✓ Plan von "+(d.n||"Partner")+" übernommen"),200);return true}}catch(e){}
  history.replaceState(null,"",location.pathname+location.search+"#start");window.dispatchEvent(new HashChangeEvent("hashchange"));setTimeout(()=>toast("Der Link konnte nicht gelesen werden."),200);return false}
 function toast(t){const d=document.createElement("div");d.textContent=t;d.style.cssText="position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#123;color:#fff;padding:12px 18px;border-radius:14px;z-index:9999;box-shadow:0 6px 20px #0006;max-width:90vw";document.body.appendChild(d);setTimeout(()=>d.remove(),4500)}
 // ---------- Orte (Favoriten) ----------
 const KF="events-wangen-favorten",KS="events-wangen-ortwahl",KLY="events-wangen-start-layout";
 const DEFFAV=[{n:"Solothurn",lat:47.2088,lon:7.5323},{n:"Langenthal",lat:47.2153,lon:7.7877},{n:"Bern",lat:46.948,lon:7.4474}];
 const favs=()=>{const f=ld(KF,null);return Array.isArray(f)&&f.length?f:DEFFAV.slice()};
 const KPL={webcam:"events-wangen-ort-webcam",karten:"events-wangen-ort-karten"};
 const placeFor=k=>{const v=localStorage.getItem(KPL[k]);if(!v)return curPlace();if(v[0]==="{"){try{const o=JSON.parse(v);if(o&&o.n&&isFinite(o.lat)&&isFinite(o.lon))return o}catch(e){}return curPlace()}const all=[WX.HOME].concat(favs());return all.find(p=>p.n===v)||curPlace()};
 const placeSel=k=>'<div class="wlk" style="margin:0 0 8px"><button type="button" class="chip" id="po-btn">📍 Ort: '+esc(placeFor(k).n)+(localStorage.getItem(KPL[k])?"":" (wie Wetter)")+' ▾</button></div>';
 const bindPlace=(ov,k)=>{const b=ov.querySelector("#po-btn");if(b)b.onclick=()=>{ov.remove();placeDialog(k)}};
 function placeDialog(k){const ov=document.createElement("div");ov.style.cssText="position:fixed;inset:0;background:#0009;z-index:9998;display:flex;align-items:center;justify-content:center;padding:12px";
  const cur=placeFor(k),own=!!localStorage.getItem(KPL[k]);
  const set=v=>{if(v)localStorage.setItem(KPL[k],typeof v==="string"?v:JSON.stringify(v));else localStorage.removeItem(KPL[k]);ov.remove();render()};
  const all=[WX.HOME].concat(favs()),row=(lbl,on,id)=>'<button type="button" class="chip'+(on?" on":"")+'" data-po="'+esc(id)+'" style="display:flex;width:100%;justify-content:flex-start;margin:0 0 6px;text-align:left">'+(on?"✓ ":"")+lbl+'</button>';
  ov.innerHTML='<div style="background:var(--card);color:var(--ink);border-radius:18px;max-width:440px;width:100%;max-height:90vh;overflow:auto;padding:16px;box-shadow:0 10px 40px #0006"><h3 style="margin:0 0 4px">📍 Ort für '+(k==="webcam"?"die Webcam":"die Wetterkarten")+'</h3><p class="ss" style="margin:0 0 8px">Grundeinstellung: gleicher Ort wie beim Wetter. Du kannst hier einen anderen Ort wählen oder selbst einen suchen.</p>'
   +row("Wie das Wetter ("+esc(curPlace().n)+")",!own,"")+all.map(p=>row((p===WX.HOME?"🏠 ":"")+esc(p.n),own&&p.n===cur.n,p.n)).join("")
   +(own&&!all.some(p=>p.n===cur.n)?row(esc(cur.n),true,JSON.stringify(cur)):"")
   +'<h4 style="margin:12px 0 6px">🔎 Anderen Ort suchen</h4><div style="display:flex;gap:6px"><input id="po-q" placeholder="z. B. Lugano, Peñíscola, Sydney" style="flex:1;padding:9px;border:1px solid var(--line);border-radius:10px;font:inherit"><button type="button" class="chip on" id="po-go">Suchen</button></div><div id="po-m" class="ss" style="min-height:18px;margin-top:4px"></div><div class="wlk"><button type="button" class="chip" id="po-x">Abbrechen</button></div></div>';
  ov.querySelectorAll("[data-po]").forEach(b=>b.onclick=()=>set(b.dataset.po));
  const go=async()=>{const q=ov.querySelector("#po-q").value.trim();if(!q)return;ov.querySelector("#po-m").textContent="Suche …";const g=await WX.geo(q);if(!g){ov.querySelector("#po-m").textContent="Ort «"+q+"» nicht gefunden.";return}set({n:g.n.split(",")[0],lat:g.lat,lon:g.lon})};
  ov.querySelector("#po-go").onclick=go;ov.querySelector("#po-q").onkeydown=e=>{if(e.key==="Enter")go()};ov.querySelector("#po-x").onclick=()=>ov.remove();
  ov.onclick=e=>{if(e.target===ov)ov.remove()};document.body.appendChild(ov)}
 const curPlace=()=>{const n=localStorage.getItem(KS);return favs().find(f=>f.n===n)||WX.HOME};
 const mapsFor=p=>({radar:["🌧️ Regenradar","rain",8,p.lat,p.lon],wind:["💨 Wind","wind",8,p.lat,p.lon],temp:["🌡️ Temperatur","temp",8,p.lat,p.lon],clouds:["☁️ Wolken","clouds",8,p.lat,p.lon],eu:["🇪🇺 Europa (Wind)","wind",4,49,10],eur:["🇪🇺 Europa (Regen)","rain",4,49,10],pollen:["🌼 Pollen (Schweiz)","pollen",0,p.lat,p.lon]});
 // ---------- Anordnung (verschieben, Grösse, fixieren) – nur für diese Person auf diesem Gerät ----------
 const DEFL={wx:{w:12},salsa:{w:12},laeden:{w:6},plaene:{w:6},karten:{w:6},webcams:{w:6},teilen:{w:6},fer:{w:12}};
 let editOn=false,ro=null,wxDays=+localStorage.getItem("events-wangen-wx-tage")===16?16:7;
 const lay=()=>{const l=ld(KLY,null);return l&&l.c&&l.ver===3?l:{c:{},o:[],ver:3}};
 const lsave=l=>{l.ver=3;try{localStorage.setItem(KLY,JSON.stringify(l))}catch(e){}};
 const cfg=(l,id)=>Object.assign({w:(DEFL[id]||{w:6}).w,h:0,pin:0,x:0,y:0},l.c[id]||{});
 const isMob=()=>window.matchMedia("(max-width:719px)").matches||document.documentElement.dataset.view==="mobil";
 function autoRows(card){const cin=card.querySelector(".cin"),cs=getComputedStyle(card);return Math.max(4,Math.ceil((cin.offsetHeight+parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom)+8)/8))}
 function place1(card,l){const id=card.dataset.id,s=cfg(l,id),man=s.h>0;
  card.classList.toggle("man",man);card.classList.toggle("pin",!!s.pin);
  const rows=man?s.h:autoRows(card);
  card.style.gridColumn=(s.pin&&s.x?Math.min(s.x,13-s.w)+" / ":"")+"span "+s.w;
  card.style.gridRow=(s.pin&&s.y?s.y+" / ":"")+"span "+rows;
  const f=card.querySelector("[data-fill]");if(f){const fr=f.querySelector("iframe");if(fr){if(man&&!isMob()){const cr=card.getBoundingClientRect(),mr=f.getBoundingClientRect();fr.style.height=Math.max(200,Math.round(cr.bottom-mr.top-78))+"px"}else fr.style.height=CAMH+"px"}}}
 const mvb=k=>'<button type="button" class="chip mvb" data-up="'+esc(k)+'" title="nach oben">▲</button><button type="button" class="chip mvb" data-dn="'+esc(k)+'" title="nach unten">▼</button>';
 const swapBy=(arr,i,d)=>{const j=i+d;if(i<0||j<0||j>=arr.length)return arr;const a=arr.slice();const t=a[i];a[i]=a[j];a[j]=t;return a};
 function bindMv(ov,get,set){if(window.KREIHE){const rows=[...ov.querySelectorAll("[data-up]")].map(b=>b.closest("div"));KREIHE.bind(rows,el=>el.querySelector("[data-up]").dataset.up,set)}ov.querySelectorAll("[data-up]").forEach(b=>b.onclick=()=>set(swapBy(get(),get().indexOf(b.dataset.up),-1)));ov.querySelectorAll("[data-dn]").forEach(b=>b.onclick=()=>set(swapBy(get(),get().indexOf(b.dataset.dn),1)))}
 // Wetterkarten-Auswahl: Karte wählen, ausblenden, Reihenfolge
 const mapVis=MAPS=>{const weg=ld("events-wangen-karten-weg",[]),o=ld("events-wangen-karten-reihe",[]);return Object.keys(MAPS).filter(k=>!weg.includes(k)).sort((a,b)=>{const i=o.indexOf(a),j=o.indexOf(b);return (i<0?99:i)-(j<0?99:j)})};
 function mapDialog(MAPS,done,pl){const ov=document.createElement("div");ov.style.cssText="position:fixed;inset:0;background:#0009;z-index:9998;display:flex;align-items:center;justify-content:center;padding:12px";
  const draw=()=>{const vk=mapVis(MAPS),weg=ld("events-wangen-karten-weg",[]);
   ov.innerHTML='<div style="background:var(--card);color:var(--ink);border-radius:18px;max-width:440px;width:100%;max-height:90vh;overflow:auto;padding:16px;box-shadow:0 10px 40px #0006"><h3 style="margin:0 0 8px">🗺️ Wetterkarten</h3>'+placeSel("karten")
    +vk.map(k=>'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--line)"><b>'+(k===mapKind?"▶ ":"")+esc(MAPS[k][0])+'</b><span style="display:flex;gap:4px;align-items:center">'+mvb(k)+'<button type="button" class="chip" data-use="'+k+'">anzeigen</button><button type="button" class="chip" data-rm="'+k+'">✕</button></span></div>').join("")
    +'<h4 style="margin:12px 0 4px">Weitere Karten (öffnen sich separat)</h4><div class="wlk" style="margin-top:0"><a class="chip" target="_blank" rel="noopener" href="'+esc(WX.mbMap(pl.lat,pl.lon))+'">meteoblue ↗</a><a class="chip" target="_blank" rel="noopener" href="'+esc(WX.windyPage(pl.lat,pl.lon,8))+'">Windy gross ↗</a></div>'+(weg.length?'<div class="wlk"><button type="button" class="chip" id="mp-back">↺ Ausgeblendete zurückholen ('+weg.length+')</button></div>':'')+'<div class="wlk"><button type="button" class="chip on" id="mp-ok">Fertig</button></div></div>';
   bindPlace(ov,"karten");bindMv(ov,()=>mapVis(MAPS),ks=>{localStorage.setItem("events-wangen-karten-reihe",JSON.stringify(ks));draw()});
   ov.querySelectorAll("[data-use]").forEach(b=>b.onclick=()=>{mapKind=b.dataset.use;localStorage.setItem("events-wangen-karten-sel",mapKind);ov.remove();done()});
   ov.querySelectorAll("[data-rm]").forEach(b=>b.onclick=()=>{if(vk.length<2)return;localStorage.setItem("events-wangen-karten-weg",JSON.stringify(weg.concat(b.dataset.rm)));draw()});
   const bk=ov.querySelector("#mp-back");if(bk)bk.onclick=()=>{localStorage.removeItem("events-wangen-karten-weg");draw()};
   ov.querySelector("#mp-ok").onclick=()=>{ov.remove();done()}};
  ov.onclick=e=>{if(e.target===ov){ov.remove();done()}};document.body.appendChild(ov);draw()}
 function eqCards(){const a=root.querySelector('[data-id="webcams"] .cin'),b=root.querySelector('[data-id="karten"] .cin');if(!a||!b)return;a.style.minHeight=b.style.minHeight="";if(isMob())return;const h=Math.max(a.offsetHeight,b.offsetHeight);a.style.minHeight=b.style.minHeight=h+"px"}
 function applyLayout(){const grid=root.querySelector(".swg");if(!grid)return;const l=lay();
  grid.classList.toggle("swm",isMob());grid.classList.toggle("edit",editOn);
  const cards=[...grid.children],pos=id=>{const i=l.o.indexOf(id);return i<0?99+(DEFORD.indexOf(id)<0?DEFORD.length:DEFORD.indexOf(id)):i};
  cards.sort((a,b)=>pos(a.dataset.id)-pos(b.dataset.id)).forEach(c=>grid.appendChild(c));
  cards.forEach(c=>place1(c,l))}
 function buildTools(grid){grid.querySelectorAll(".card").forEach(card=>{
  const t=document.createElement("div");t.className="swt";t.innerHTML='<span class="swh" title="Ziehen zum Verschieben">⠿ Verschieben</span><button type="button" class="swp" title="Fixieren / lösen">📌</button><button type="button" class="swx" title="Modul ausblenden">✕</button>';
  card.appendChild(t);const r=document.createElement("div");r.className="swr";r.title="Ziehen = Grösse ändern, Doppelklick = automatische Höhe";card.appendChild(r);
  t.querySelector(".swp").onclick=()=>togglePin(card);t.querySelector(".swx").onclick=()=>{setVis(card.dataset.id,false);render()};
  t.querySelector(".swh").addEventListener("pointerdown",e=>startDrag(e,card,grid));
  r.addEventListener("pointerdown",e=>startResize(e,card,grid));
  r.addEventListener("dblclick",()=>{const l=lay(),s=cfg(l,card.dataset.id);if(s.pin)return;s.h=0;l.c[card.dataset.id]=s;lsave(l);applyLayout()})})}
 function gridGeo(grid){const r=grid.getBoundingClientRect(),cs=getComputedStyle(grid),left=r.left+parseFloat(cs.paddingLeft),w=r.width-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);return{left,top:r.top,colW:w/12}}
 function togglePin(card){if(isMob())return;const l=lay(),id=card.dataset.id,s=cfg(l,id),g=gridGeo(card.parentNode);
  if(s.pin){s.pin=0}else{const r=card.getBoundingClientRect();s.pin=1;s.x=Math.max(1,Math.round((r.left-3-g.left)/g.colW)+1);s.y=Math.max(1,Math.round((r.top-3-g.top)/8)+1)}
  l.c[id]=s;lsave(l);applyLayout()}
 function startDrag(e,card,grid){const l0=lay();if(cfg(l0,card.dataset.id).pin)return;e.preventDefault();
  const h=e.currentTarget;try{h.setPointerCapture(e.pointerId)}catch(x){}
  const r0=card.getBoundingClientRect(),gx=e.clientX-r0.left,gy=e.clientY-r0.top;card.classList.add("drag");
  const mv=ev=>{card.style.transform="none";const n=card.getBoundingClientRect();card.style.transform="translate("+(ev.clientX-gx-n.left)+"px,"+(ev.clientY-gy-n.top)+"px)";
   const t=document.elementsFromPoint(ev.clientX,ev.clientY).find(x=>x.classList&&x.classList.contains("card")&&x!==card&&x.parentNode===grid&&!x.classList.contains("pin"));
   if(t){const kids=[...grid.children];if(kids.indexOf(card)<kids.indexOf(t))t.after(card);else t.before(card)}
   if(ev.clientY<70)window.scrollBy(0,-16);else if(ev.clientY>window.innerHeight-70)window.scrollBy(0,16)};
  const up=()=>{window.removeEventListener("pointermove",mv);window.removeEventListener("pointerup",up);window.removeEventListener("pointercancel",up);
   card.classList.remove("drag");card.style.transform="";const l=lay();l.o=[...grid.children].map(c=>c.dataset.id);lsave(l);applyLayout()};
  window.addEventListener("pointermove",mv);window.addEventListener("pointerup",up);window.addEventListener("pointercancel",up)}
 function startResize(e,card,grid){const l0=lay(),id=card.dataset.id;if(cfg(l0,id).pin||isMob())return;e.preventDefault();
  const h=e.currentTarget;try{h.setPointerCapture(e.pointerId)}catch(x){}
  const mv=ev=>{const g=gridGeo(grid),r=card.getBoundingClientRect(),l=lay(),s=cfg(l,id);
   s.w=Math.max(3,Math.min(12,Math.round((ev.clientX-(r.left-3))/g.colW)));s.h=Math.max(8,Math.round((ev.clientY-(r.top-3))/8));l.c[id]=s;lsave(l);place1(card,l)};
  const up=()=>{window.removeEventListener("pointermove",mv);window.removeEventListener("pointerup",up);window.removeEventListener("pointercancel",up);applyLayout()};
  window.addEventListener("pointermove",mv);window.addEventListener("pointerup",up);window.addEventListener("pointercancel",up)}
 function initLayout(){const grid=root.querySelector(".swg");if(!grid)return;if(ro)ro.disconnect();
  buildTools(grid);applyLayout();
  if(window.ResizeObserver){ro=new ResizeObserver(()=>{const l=lay();grid.querySelectorAll(".card").forEach(c=>{if(!(cfg(l,c.dataset.id).h>0))place1(c,l)})});grid.querySelectorAll(".cin").forEach(c=>ro.observe(c))}}
 window.addEventListener("resize",()=>{if(!root.hidden){applyLayout();eqCards()}});
 // ---------- Module ein-/ausblenden, eigene Module ----------
 const KV="events-wangen-start-module",KCM="events-wangen-start-eigene",KSC="events-wangen-salsa-orte";
 const MODS=[["wx","🌤️","Wetter","Aktuelles Wetter und Prognose für den gewählten Ort"],["salsa","💃","Salsa-Anlässe","Heute und Wochenende in der Region, mit Bildern von salsa.ch und Google-Karte"],["laeden","🛍️","Lieblingsläden & Karten","Karten an der Kasse zeigen, Läden mit Aktionen öffnen"],["plaene","📅","Unsere Pläne","Anlässe, Wanderungen, Filme und Ferien, die wir ausgewählt haben"],["karten","🗺️","Wetterkarten","Regenradar, Wind, Temperatur"],["webcams","📹","Webcams","Live-Bilder aus der Region"],["news","📰","Infos & News","Kurzmeldungen aus SRF, Blick, NZZ und dem Ort – Auswahl je Person"],["stream","🎬","Filme & TV","Netflix, YouTube, Zattoo, Prime Video, Google TV"],["teilen","🤝","Teilen","Plan mit Daniela austauschen"]];
 const DEFORD=["wx","webcams","karten","salsa","laeden","plaene","news","stream","fer","teilen"];
 const vis=()=>ld(KV,{}),V=id=>vis()[id]!==false,customs=()=>{const c=ld(KCM,[]);return Array.isArray(c)?c:[]};
 const setVis=(id,on)=>{const v=vis();v[id]=on;try{localStorage.setItem(KV,JSON.stringify(v))}catch(e){}};
 function customHtml(c){return '<h2 class="pgh">🔗 '+esc(c.t)+'</h2><div class="wlk" style="margin-top:0"><a class="chip" target="_blank" rel="noopener" href="'+esc(c.u)+'">Öffnen ↗</a></div>'+(c.e?'<iframe loading="lazy" title="'+esc(c.t)+'" src="'+esc(c.u)+'" style="width:100%;height:340px;border:0;border-radius:12px;margin-top:10px;background:var(--bg)"></iframe><p class="ss">Manche Seiten erlauben kein Einbetten – dann bleibt das Feld leer und du nutzt «Öffnen».</p>':'')}
 function openMods(){const ov=document.createElement("div");ov.style.cssText="position:fixed;inset:0;background:#0008;z-index:9999;display:flex;align-items:center;justify-content:center;padding:14px";
  const tr=ld(KT,{}),list=MODS.concat(tr.ziel?[["fer","✈️","Wetter am Ferienort","Erscheint, sobald ein Ferienort gewählt ist"]]:[]).map(m=>({id:m[0],ic:m[1],t:m[2],d:m[3],c:0})).concat(customs().map(c=>({id:c.id,ic:"🔗",t:c.t,d:c.u,c:1})));
  const draw=()=>{const vv=vis(),L=list.slice(0,0).concat(MODS.concat(tr.ziel?[["fer","✈️","Wetter am Ferienort","Erscheint, sobald ein Ferienort gewählt ist"]]:[]).map(m=>({id:m[0],ic:m[1],t:m[2],d:m[3],c:0})),customs().map(c=>({id:c.id,ic:"🔗",t:c.t,d:c.u,c:1})));
   ov.innerHTML='<div style="background:var(--card);color:var(--ink);border-radius:18px;max-width:480px;width:100%;max-height:90vh;overflow:auto;padding:16px;box-shadow:0 10px 40px #0006"><h3 style="margin:0 0 4px">🧩 Module der Startseite</h3><p class="ss" style="margin:0 0 10px">Häkchen = sichtbar. Das gilt nur für dich auf diesem Gerät.</p>'
   +L.map(m=>'<label style="display:flex;gap:10px;align-items:flex-start;padding:8px 6px;border-bottom:1px solid var(--line);cursor:pointer;margin:0"><input type="checkbox" data-id="'+esc(m.id)+'" '+(vv[m.id]!==false?"checked":"")+' style="width:auto;margin-top:4px"><span style="flex:1;min-width:0"><b style="font-size:15px">'+m.ic+' '+esc(m.t)+'</b><br><span class="ss" style="word-break:break-all">'+esc(m.d)+'</span></span>'+(m.c?'<button type="button" data-del="'+esc(m.id)+'" class="chip" style="padding:3px 9px">✕</button>':'')+'</label>').join("")
   +'<h4 style="margin:14px 0 6px">＋ Eigenes Modul</h4><label>Titel</label><input id="cm-t" placeholder="z. B. SBB Fahrplan"><label style="margin-top:6px">Webadresse</label><input id="cm-u" placeholder="https://…"><label style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="cm-e" style="width:auto"> direkt in der Seite anzeigen (wenn die Seite es erlaubt)</label>'
   +'<div class="wlk"><button type="button" class="chip" id="cm-add">＋ Hinzufügen</button><button type="button" class="chip on" id="cm-ok">Fertig</button></div></div>';
   ov.querySelectorAll("input[data-id]").forEach(i=>i.onchange=()=>setVis(i.dataset.id,i.checked));
   ov.querySelectorAll("[data-del]").forEach(b=>b.onclick=e=>{e.preventDefault();const id=b.dataset.del;localStorage.setItem(KCM,JSON.stringify(customs().filter(c=>c.id!==id)));const v=vis();delete v[id];localStorage.setItem(KV,JSON.stringify(v));draw()});
   ov.querySelector("#cm-add").onclick=()=>{const t=ov.querySelector("#cm-t").value.trim();let u=ov.querySelector("#cm-u").value.trim();if(!t||!u)return;if(!/^https?:\/\//i.test(u))u="https://"+u;const c=customs();c.push({id:"c"+Date.now().toString(36),t,u,e:ov.querySelector("#cm-e").checked});localStorage.setItem(KCM,JSON.stringify(c));draw()};
   ov.querySelector("#cm-ok").onclick=()=>{ov.remove();render()}};
  ov.onclick=e=>{if(e.target===ov){ov.remove();render()}};document.body.appendChild(ov);draw()}
 // ---------- Salsa-Anlässe (Daten: salsa.ch Agenda) ----------
 const SAL_DEF=["Langenthal","Solothurn","Bern","Luzern","Basel"];
 const ymd=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
 function salDayList(){const n=new Date(),dow=n.getDay(),add=k=>{const d=new Date(n);d.setDate(n.getDate()+k);return ymd(d)},out=[[ymd(n),"Heute"]];
  const wd=["So","Mo","Di","Mi","Do","Fr","Sa"];const tg=[[5,dow>=1&&dow<=5],[6,dow>=1&&dow<=6],[0,true]];
  tg.forEach(([t,ok])=>{if(!ok)return;const k=(t-dow+7)%7;if(k===0)return;out.push([add(k),wd[t]])});return out}
 let salOff=new Set(),salSel=null;
 const salCities=()=>{const c=ld(KSC,null);return Array.isArray(c)?c:SAL_DEF.slice()};
 function salEvents(days,cities){const S=window.SALSA,D=window.SALD||{},out=[];if(!S)return out;
  S.L.forEach(s=>{const d="20"+s.slice(0,2)+"-"+s.slice(2,4)+"-"+s.slice(4,6);if(!days.includes(d))return;const t=S.T[+s.slice(10)];if(!t||!cities.includes(t[1]))return;const x=D[s]||{},tm=s.slice(6,10);
   out.push({s,d,tm:tm==="----"?"":tm.slice(0,2)+":"+tm.slice(2),title:t[0],city:t[1],a:x.a||"",img:x.i?"https://www.salsa.ch/"+x.i:"",u:x.u?"https://www.salsa.ch"+x.u:"https://www.salsa.ch/events",p:x.p||""})});
  return out.sort((a,b)=>(a.d+(a.tm||"99")).localeCompare(b.d+(b.tm||"99")))}
 const gq=e=>e.a||(e.title+" "+e.city);
 const gmEmbed=q=>"https://maps.google.com/maps?q="+encodeURIComponent(q)+"&z=15&output=embed";

 // ---------- Webcam-Fenster (gewählte Webcams werden gemerkt und sind sofort aktiv) ----------
 const CAMH=330,KW="events-wangen-webcams",KSTOP="events-wangen-webcam-stopp";
 const camWx=()=>localStorage.getItem("events-wangen-wc-wetter")!=="0";
 const camPlay=()=>localStorage.getItem(KSTOP)!=="1";
 const CAM0=[{id:"d-wangen",n:"Wangen an der Aare",u:"https://webcams.meteonews.net/webcams/standard/640x480/11370.jpg",o:"Wangen an der Aare"}];
 const camD=()=>{let d=ld(KW,null);if(!(d&&Array.isArray(d.list)))d={list:[],sel:{}};if(!d.seeded){d.list=CAM0.filter(c=>!d.list.some(x=>x.id===c.id)).concat(d.list);d.seeded=1;try{localStorage.setItem(KW,JSON.stringify(d))}catch(e){}}return d};
 const camS=d=>{try{localStorage.setItem(KW,JSON.stringify(d))}catch(e){}};
 const CAMFAIL=new Set();
 const camSrc=(u,play,noimg)=>{if(play===undefined)play=true;u=String(u||"").trim();if(!/^https?:\/\//i.test(u))return null;let m;
  if(/\.(jpe?g|png|gif|webp)(\?|#|$)/i.test(u))return{t:"img",u};
  if((m=u.match(/(?:youtube\.com\/(?:watch\?v=|live\/|embed\/)|youtu\.be\/)([\w-]{11})/)))return{t:"if",u:"https://www.youtube.com/embed/"+m[1]+"?autoplay="+(play?1:0)+"&mute=1"};
  if((m=u.match(/ipcamlive\.com\/player\/player\.php\?(?:.*&)?alias=(\w+)/i))){if(!noimg&&(isMob()||matchMedia("(pointer:coarse)").matches))return{t:"img",u:"https://g0.ipcamlive.com/player/snapshot.php?alias="+m[1]};return{t:"if",u:"https://g0.ipcamlive.com/player/player.php?alias="+m[1]+"&autoplay="+(play?1:0)+"&mute=1&disablezoombutton=1&disableframecapture=1&disabletimelapseplayer=1&disabledownloadbutton=1&disableplaybackspeedbutton=1"}}
  if((m=u.match(/windy\.com\/(?:webcams\/|.*?\/webcams\/)(\d{6,})/))&&!noimg&&(isMob()||matchMedia("(pointer:coarse)").matches))return{t:"img",u:"https://images-webcams.windy.com/"+m[1].slice(-2)+"/"+m[1]+"/current/original/"+m[1]+".jpg"};
  if((m=u.match(/windy\.com\/(?:webcams\/|.*?\/webcams\/)(\d{6,})/)))return{t:"if",u:"https://webcams.windy.com/webcams/public/embed/player?webcamId="+m[1]+"&playerType=day&loop=1&autoPlay="+(play?1:0)+"&interactive=1&autoFullScreenOnOverlayPlay=0"};
  return{t:"if",u}};
 // Aus Link, geteiltem Text oder Einbettungs-Code (<iframe>/<img>) die Webcam-Adresse herausholen
 function camParse(t){t=String(t||"");let m,u="",l="",n="";
  if((m=t.match(/<iframe[^>]*\ssrc=["']([^"']+)["']/i)))u=m[1];
  else if((m=t.match(/<img[^>]*\ssrc=["']([^"']+)["']/i))){u=m[1];const a=t.match(/<a[^>]*\shref=["']([^"']+)["']/i);if(a)l=a[1]}
  if(!u&&(m=t.match(/https?:\/\/[^\s"'<>]+/)))u=m[0];
  if(u.startsWith("//"))u="https:"+u;
  if((m=t.match(/\stitle=["']([^"']+)["']/i))||(m=t.match(/\salt=["']([^"']+)["']/i)))n=m[1];
  if(!n){const x=t.replace(/<[^>]*>/g," ").replace(/https?:\/\/\S+/g," ").trim();if(x&&x.length<70)n=x}
  if(!n&&u){try{n=new URL(u).hostname.replace(/^www\./,"")}catch(e){}}
  return{u:u.replace(/&amp;/g,"&"),l,n}}
 // Vorschläge: öffentliche Windy-Webcams (Einbettung durch Windy selbst), nach Ort gruppiert
 const ALIAS={"Wien":["vienna"],"Genf":["geneva","genève","geneve"],"Venedig":["venice","venezia"],"Zürich":["zurich","zürichsee"],"Luzern":["lucerne"],"Locarno":["ascona","minusio"],"Peñíscola":["peniscola","peníscola"],"Bern":["berne"],"Solothurn":["olten"],"Fribourg":["freiburg"]};
 const CAT=[["Biel","Jardin du Paradis – Energie Service","1697032304"],["Biel","Magglingen – Blick auf den Bielersee","1349962206"],["Biel","Ipsach – Nidauwald / Bielersee","1423817599"],
  ["Bern","Bellevue Palace","1000485168"],
  ["Solothurn","Olten – Alte Brücke (Aare)","1271674330"],
  ["Basel","Mittlere Brücke / Münster / Rhein","1437749515"],
  ["Genf","Cologny – Société Nautique (Genfersee)","1793908716"],
  ["Lugano","Piazza Riforma","1228461165"],
  ["Locarno","Locarno – Ascona – Lago Maggiore","1437749826"],
  ["Luzern","Altstadt mit Kapellbrücke","1119270291"],
  ["Zürich","Sechseläutenplatz","1358084658"],["Zürich","Zürichsee – Thalwil","1434950911"],["Zürich","Zürichsee – Panorama","1697036751"],
  ["Zermatt","Gornergrat","1653991636"],
  ["Peñíscola","Peñíscola – Castell & Playa Norte (Live-Video)","cvPenyiscola"],["Peñíscola","Playa Norte – Hotel Mediterráneo (Live-Video)","ip629db8e5cfbd0"],
  ["Peñíscola","Peñíscola","1709454773"],["Peñíscola","Xert – Dorf, Blick nach Westen","wg33939"],["Peñíscola","La Sénia – Fenster zum Internet","1603579123"],["Peñíscola","Sant Mateu – Plaça Major (Tourismus)","cvSantMateu"],["Peñíscola","Alcossebre – Hafen (Tourismus)","cvAlcossebre"],
  ["Paris","Eiffelturm (Chaillot)","1706619137"],
  ["Venedig","Canal Grande – San Marco","1576781099"],
  ["London","Westminster Bridge","1508415589"],
  ["Wien","Rathausplatz","1183133145"],["Wien","Hofburg","1381419010"],["Wien","Ringstrasse","1234952309"]];
 const mt=(k,t)=>{t=String(t).toLowerCase();return [k].concat(ALIAS[k]||[]).some(x=>t.includes(x.toLowerCase()))};
 const SEE=new Set(["1349962206","1423817599","1649936371","1793908716","1437749826","1119270291","1434950911","1697036751","1576781099","1709454773","cvPenyiscola","ip629db8e5cfbd0","cvSantMateu","cvAlcossebre","wg33939","1603579123"]);
 const catGone=()=>camD().cgone||[];
 const SKY={"sky5406":["https://www.servigroup.com/es/hotel-papa-luna-peniscola/webcam-peniscola/"]};
 const CV={"cvPenyiscola":"es/castello-castellon/peniscola-peniscola/webcams/peniscola-1","cvVinaros":"es/castello-castellon/vinaros/webcams/vinaros-2","cvSantMateu":"es/castello-castellon/sant-mateu/webcams/sant-mateu-1","cvAlcossebre":"es/castello-castellon/alcala-de-xivert-alcossebre/webcams/alcala-de-xivert-alcossebre-1"};
 const IPC={"ip629db8e5cfbd0":"629db8e5cfbd0"};
 const WG={"wg33939":"https://images.webcamgalore.com/33939-current-webcam-Xert.jpg"};
 const catU=i=>IPC[i]?"https://g0.ipcamlive.com/player/player.php?alias="+IPC[i]+"&autoplay=1&mute=1":WG[i]?WG[i]:CV[i]?"https://streaming.comunitatvalenciana.com/static/"+i.slice(2)+"/webcam_mini.png":SKY[i]?"https://embed.skylinewebcams.com/img/"+i.slice(3)+".jpg":"https://www.windy.com/webcams/"+i;
 const catL=i=>CV[i]?"https://www.comunitatvalenciana.com/"+CV[i]:SKY[i]?SKY[i][0]:undefined;
 const catFor=pl=>{const g=catGone(),seen=new Set();return CAT.filter(c=>mt(c[0],pl.n)&&!g.includes(c[2])&&!seen.has(c[2])&&seen.add(c[2])).map(c=>({id:"c"+c[2],n:c[1],u:catU(c[2]),l:catL(c[2]),o:pl.n,cat:c[2],see:SEE.has(c[2])}))};
 const WCEU={};
 const wceuFor=pl=>{const k=Object.keys(WCEU).find(x=>mt(x,pl.n));return k?WCEU[k]:[]};
 const wceuHtml=pl=>wceuFor(pl).map(w=>'<a class="wth wlink" target="_blank" rel="noopener" href="https://worldcam.eu/webcams/europe/spain/'+w[1]+'" title="'+esc(w[0]+" · "+w[2]+" km · worldcam.eu")+'" aria-label="'+esc(w[0]+" auf worldcam.eu öffnen")+'"><span class="wtf">🌐</span><span class="wtk">'+w[2]+' km</span></a>').join("");
 const camThumb=c=>{const u=String(c.u||""),ip=u.match(/ipcamlive\.com\/player\/player\.php\?(?:.*&)?alias=(\w+)/i);if(ip)return"https://g0.ipcamlive.com/player/snapshot.php?alias="+ip[1];const m=u.match(/windy\.com\/(?:webcams\/|.*?\/webcams\/)(\d{6,})/);if(m)return"https://images-webcams.windy.com/"+m[1].slice(-2)+"/"+m[1]+"/current/thumbnail/"+m[1]+".jpg";const x=camSrc(u);return x&&x.t==="img"?x.u:""};
 function camFor(pl){const d=camD(),own=d.list.filter(c=>!c.o||c.o===pl.n),mine0=own.concat(catFor(pl).filter(c=>!own.some(x=>camSrc(x.u)&&camSrc(x.u).u===camSrc(c.u).u)));
  const fav=d.fav||{},ord=(d.ord||{})[pl.n]||[],oi=c=>{const i=ord.indexOf(c.id);return i<0?999:i};
  const mine=mine0.map((c,i)=>({c,i})).sort((x,y)=>(fav[y.c.id]?1:0)-(fav[x.c.id]?1:0)||oi(x.c)-oi(y.c)||x.i-y.i).map(x=>x.c);
  const sid=d.sel[pl.n];return{d,mine,cur:mine.find(c=>c.id===sid)||mine.find(c=>fav[c.id])||mine.find(c=>c.see)||mine[0]||null}}
 async function wcWeather(box,pl){if(!box)return;try{const d=await WX.forecast(pl.lat,pl.lon,7);if(!document.body.contains(box))return;const c=d.current,D=d.daily,w=WX.WMO(c.weather_code),dn=["So","Mo","Di","Mi","Do","Fr","Sa"];
   box.innerHTML='<div class="wcw-h"><span class="wcw-i">'+w[0]+'</span><div><b class="wcw-t">'+Math.round(c.temperature_2m)+'°</b><div class="ss">'+esc(w[1])+' · '+Math.round(c.wind_speed_10m)+' km/h</div></div></div><div class="ss wcw-p">Wetter in '+esc(pl.n.split(",")[0])+' · 7 Tage</div><div class="wcw-d" data-band="1">'+D.time.slice(0,7).map((t,i)=>{const x=WX.WMO(D.weather_code[i]),p=D.precipitation_probability_max&&D.precipitation_probability_max[i]!=null?D.precipitation_probability_max[i]:null;return '<div class="wcr'+(i===0?" td":"")+'" title="'+esc(x[1])+'"><span class="n">'+(i===0?"Heute":dn[new Date(t+"T12:00").getDay()])+'</span><span class="i">'+x[0]+'</span><span class="t"><b>'+Math.round(D.temperature_2m_max[i])+'°</b> <small>'+Math.round(D.temperature_2m_min[i])+'°</small></span><span class="r">'+(p!=null?"💧"+p+"%":"")+'</span></div>'}).join("")+'</div>';WX.bindBand(box)}catch(e){box.innerHTML='<p class="ss">Wetter gerade nicht erreichbar.</p>'}}
 function camDash(el,name){
  const run=()=>{try{if(!window.dashjs||!(window.ManagedMediaSource||window.MediaSource))return;
   const box=el.querySelector("#wc-box");if(!box||box.querySelector("video"))return;
   const v=document.createElement("video");v.muted=true;v.autoplay=true;v.playsInline=true;v.setAttribute("playsinline","");v.setAttribute("muted","");v.disableRemotePlayback=true;v.style.cssText="position:absolute;left:0;top:0;width:100%;height:"+CAMH+"px;object-fit:cover;background:#000;display:none";
   box.insertBefore(v,box.firstChild);
   const p=dashjs.MediaPlayer().create();window.__dash=p;p.updateSettings({streaming:{delay:{liveDelay:6},buffer:{fastSwitchEnabled:true}}});
   let ok=false;const bad=()=>{if(!ok){try{p.reset()}catch(e){}v.remove()}};
   v.addEventListener("playing",()=>{ok=true;v.style.display="block";const im=box.querySelector("img");if(im)im.style.visibility="hidden";clearInterval(window.__camT);const c=document.getElementById("wc-cap");if(c)c.textContent="🔴 Live-Video · läuft direkt von der Tourismusbehörde"});
   p.on("error",bad);setTimeout(bad,15000);
   p.initialize(v,"https://streaming.comunitatvalenciana.com/webcam/"+name+"/manifest.mpd",true)}catch(e){}};
  if(window.dashjs)return run();
  if(window.__dashLoading)return;window.__dashLoading=1;const sc=document.createElement("script");sc.src="https://cdn.jsdelivr.net/npm/dashjs@5.3.0/dist/modern/umd/dash.all.min.js";sc.onload=()=>{window.__dashLoading=0;run()};sc.onerror=()=>{window.__dashLoading=0};document.head.appendChild(sc)}
 function drawCam(el,pl,tr){if(!el)return;const {mine,cur,d}=camFor(pl);
  const q=u=>"https://www.google.com/search?q="+encodeURIComponent("Webcam live "+u);
const st0=document.getElementById("wc-strip");if(st0)st0.innerHTML="";const on0=document.getElementById("wc-ortn");if(on0)on0.textContent="· "+String(pl.n).split(",")[0];
  if(!cur){el.innerHTML='<div class="wcempty" style="min-height:'+CAMH+'px"><div class="wce-i">📹</div><b>Noch keine Webcam für '+esc(pl.n)+'</b><p class="ss">Such dir eine passende Webcam aus den Vorschlägen oder füge eine eigene ein. Sie bleibt gespeichert und ist beim nächsten Mal gleich aktiv.</p><div class="wlk" style="justify-content:center"><button type="button" class="chip on" id="wc-s2">🔎 Webcam suchen</button><button type="button" class="chip" id="wc-add">＋ Eigene einfügen</button></div></div>';
   const s2=el.querySelector("#wc-s2");if(s2)s2.onclick=()=>findDialog(pl,()=>drawCam(el,pl,tr));
   const b=el.querySelector("#wc-add");if(b)b.onclick=()=>camDialog(pl,()=>drawCam(el,pl,tr));return}  const play=camPlay(),s=camSrc(cur.u,play,CAMFAIL.has(cur.id));
  const st=document.getElementById("wc-strip");if(st){st.innerHTML=mine.map(c=>{const tu=camThumb(c);return '<button type="button" class="wth'+(c.id===cur.id?" on":"")+'" data-w="'+esc(c.id)+'" title="'+esc(c.n)+'" aria-label="'+esc(c.n)+'">'+(tu?'<img alt="" loading="lazy" draggable="false" src="'+esc(tu)+'" onerror="this.remove()">':'')+'<span class="wtf">📹</span><span class="lfav cstar" data-star="'+esc(c.id)+'" title="Favorit">'+((d.fav||{})[c.id]?"★":"☆")+'</span></button>'}).join("")+wceuHtml(pl);WX.bindBand(document);
   st.querySelectorAll("[data-star]").forEach(x=>x.onclick=e=>{e.stopPropagation();e.preventDefault();const dd=camD();dd.fav=dd.fav||{};const k=x.dataset.star;if(dd.fav[k])delete dd.fav[k];else{dd.fav[k]=1;dd.sel[pl.n]=k}camS(dd);drawCam(el,pl,tr)});
   if(window.KREIHE)KREIHE.bind([...st.querySelectorAll("[data-w]")],b=>b.dataset.w,ids=>{const dd=camD();dd.ord=dd.ord||{};dd.ord[pl.n]=ids;camS(dd);drawCam(el,pl,tr)})}
  const wxOn=camWx();el.innerHTML='<div class="wcg'+(wxOn?"":" wcg1")+'"><div class="wcl"><div class="wmap wcm" id="wc-box">'+(s&&s.t==="img"?'<img alt="Webcam" onerror="this.dispatchEvent(new CustomEvent(\'camerr\',{bubbles:true}))" src="'+esc(s.u)+(s.u.includes("?")?"&":"?")+'t='+Date.now()+'" style="width:100%;height:'+CAMH+'px;object-fit:cover;display:block">':'<iframe title="Webcam" loading="lazy" allow="autoplay; fullscreen; encrypted-media" allowfullscreen src="'+esc(s?s.u:"")+'" style="height:'+CAMH+'px"></iframe>')+'<button type="button" class="chip wfs" data-fs="wc-box" title="Vollbild" aria-label="Vollbild">⛶</button></div>'
   +'<div class="ss" id="wc-cap" style="margin-top:4px">'+(!play?"⏸ angehalten – mit ▶ oben starten":s&&s.t==="img"?"🔴 Live · Bild wird alle 10 Sekunden erneuert":"▶ läuft")+'</div>'+(cur.l&&s&&s.t==="img"?'<a class="chip on wlive" target="_blank" rel="noopener" href="'+esc(cur.l)+'">▶ Live-Video ansehen ↗</a>':'')+'</div>'+(wxOn?'<div class="wcw" id="wc-wx"><p class="ss">Wetter wird geladen …</p></div>':'')+'</div>';
  if(wxOn)wcWeather(el.querySelector("#wc-wx"),pl);
  el.addEventListener("camerr",function f(){el.removeEventListener("camerr",f);if(s&&s.t==="img"&&/windy\.com/.test(cur.u)&&!CAMFAIL.has(cur.id)){CAMFAIL.add(cur.id);drawCam(el,pl,tr);return}
   const bx=el.querySelector("#wc-box");if(bx&&!bx.querySelector(".wblk")){bx.insertAdjacentHTML("beforeend",'<div class="wblk"><b>Webcam wird nicht angezeigt</b><span>Vermutlich blockiert ein Werbe- oder Inhaltsblocker das Bild. Schalte ihn für diese Seite aus (Safari: «aA» in der Adressleiste → «Inhaltsblocker ausschalten», oder in der Blocker-App diese Seite als Ausnahme eintragen).</span><a class="chip on" target="_blank" rel="noopener" href="'+esc(cur.l||cur.u)+'">Webcam direkt öffnen ↗</a></div>')}},{once:true});
  if(cur.l&&s&&s.t==="img"){const ci=el.querySelector("#wc-box img");if(ci){ci.style.cursor="pointer";ci.onclick=()=>window.open(cur.l,"_blank","noopener")}}
  try{if(window.__dash){window.__dash.reset();window.__dash=null}}catch(e){}
  if(play&&cur.cat&&CV[cur.cat]&&s&&s.t==="img")camDash(el,cur.cat.slice(2));
  const wbx=el.querySelector("#wc-box");if(wbx)wbx.insertAdjacentHTML("beforeend",'<a class="chip wfs wfo" target="_blank" rel="noopener" title="Webcam öffnen" aria-label="Webcam öffnen" href="'+esc(cur.l||cur.u)+'">↗</a>');
  setTimeout(eqCards,50);WX.bindFs(el);(document.getElementById("wc-strip")||el).querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{const dd=camD();dd.sel[pl.n]=b.dataset.w;camS(dd);drawCam(el,pl,tr)})
  // Bild-Webcams «laufen»: alle 10 Sekunden neues Bild laden, solange sie sichtbar sind
  clearInterval(window.__camT);if(window.__camV)document.removeEventListener("visibilitychange",window.__camV);const im=el.querySelector("#wc-box img");
  if(im&&play){const base=s.u,cap=()=>document.getElementById("wc-cap");
   const tick=()=>{if(!document.body.contains(im)){clearInterval(window.__camT);document.removeEventListener("visibilitychange",window.__camV);return}if(document.hidden)return;const n=new Image();n.onload=()=>{im.src=n.src;const c=cap();if(c){const d=new Date(),p=x=>String(x).padStart(2,"0");c.textContent="🔴 Live · erneuert "+p(d.getHours())+":"+p(d.getMinutes())+":"+p(d.getSeconds())}};n.src=base+(base.includes("?")?"&":"?")+"t="+Date.now()};
   window.__camT=setInterval(tick,10000);window.__camV=()=>{if(!document.hidden)tick()};document.addEventListener("visibilitychange",window.__camV);window.addEventListener("pageshow",window.__camV)}} // Webcam-Suche weltweit: sammelt alle Fundstellen-Links zu einem Ort
 function findDialog(pl,done){const ov=document.createElement("div");ov.style.cssText="position:fixed;inset:0;background:#0009;z-index:9998;display:flex;align-items:center;justify-content:center;padding:12px";
  ov.innerHTML='<div style="background:var(--card);color:var(--ink);border-radius:18px;max-width:520px;width:100%;max-height:90vh;overflow:auto;padding:16px;box-shadow:0 10px 40px #0006"><h3 style="margin:0 0 6px">🌍 Webcams weltweit suchen</h3><div style="display:flex;gap:6px"><input id="fd-q" placeholder="Ort suchen – leer lassen = alle Vorschläge" value="'+esc(pl.n)+'" style="flex:1;padding:9px;border:1px solid var(--line);border-radius:10px;font:inherit"><button type="button" class="chip on" id="fd-go">Suchen</button></div><div id="fd-r" style="margin-top:10px"></div><div class="wlk"><button type="button" class="chip" id="fd-x">Schliessen</button></div></div>';
  const E=encodeURIComponent,L=(t,u,d)=>'<a class="chip" target="_blank" rel="noopener" href="'+esc(u)+'" style="display:flex;flex-direction:column;align-items:flex-start;text-decoration:none;border-radius:14px;padding:8px 12px;margin:0 0 6px"><b>'+t+' ↗</b><small class="ss">'+d+'</small></a>';
  const go=async()=>{const q=ov.querySelector("#fd-q").value.trim();const box=ov.querySelector("#fd-r");box.innerHTML='<p class="ss">Suche …</p>';
   const g=await WX.geo(q),tk=q.toLowerCase().split(/[\s,]+/).filter(t=>t.length>1),seenH=new Set(),hits=CAT.filter(c=>!tk.length||tk.some(t=>(c[0]+" "+(ALIAS[c[0]]||[]).join(" ")+" "+c[1]).toLowerCase().includes(t))&&!seenH.has(c[2])&&seenH.add(c[2])),have=camFor(pl).mine;
   const G=x=>"https://www.google.com/search?q="+E(x),S=(site)=>G("webcam "+q+" live site:"+site);
   let h='';
   let lastP="";h+='<h4 style="margin:4px 0">'+(tk.length?"Gefundene Webcams":"Alle Vorschläge")+'</h4>'+(hits.length?hits.map(c=>{const on=have.some(x=>x.cat===c[2]);const hd=(tk.length&&hits.every(x=>x[0]===hits[0][0]))||c[0]===lastP?"":'<div class="ss" style="margin:10px 0 0;font-weight:700">'+esc(c[0])+'</div>';lastP=c[0];return hd+'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid var(--line)"><span><b>'+esc(c[1])+'</b><br><small class="ss">'+esc(c[0])+'</small></span><span style="display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end"><button type="button" class="chip on" data-viewc="'+c[2]+'">▶ ansehen</button>'+(on?'<button type="button" class="chip" data-rmc="'+c[2]+'">✕ wegnehmen</button>':'<button type="button" class="chip on" data-addc="'+c[2]+'">＋ hinzufügen</button>')+'</span></div>'}).join(""):'<p class="ss">Für «'+esc(q)+'» habe ich noch keine fertige Webcam. Unten findest du Suchlinks zu allen Portalen – Link kopieren und unter «⚙️ Auswahl» einfügen.</p>');
   if((camD().cgone||[]).length)h+='<div class="wlk"><button type="button" class="chip" id="fd-back">↺ Entfernte Vorschläge zurückholen ('+camD().cgone.length+')</button></div>';
   h+='<h4 style="margin:12px 0 4px">Webcam-Portale</h4>';
   if(g)h+=L("Windy – Webcam-Karte",'https://www.windy.com/-Webcams-webcams?'+g.lat.toFixed(3)+','+g.lon.toFixed(3)+',10',"Alle Webcams rund um "+esc(g.n)+" auf der Karte");
   h+=L("SkylineWebcams",S("skylinewebcams.com"),"Live-Videos, vor allem Strand, Städte und Berge")
    +L("meteoblue Webcams",S("meteoblue.com"),"Webcams bei Wetterseiten")
    +L("meteonews / MeteoSchweiz",S("meteonews.ch"),"Schweizer Wetter-Webcams")
    +L("Windfinder",S("windfinder.com"),"Webcams an Seen und Küsten")
    +L("Bergfex",S("bergfex.com"),"Berge, Skigebiete und Orte")
    +L("EarthCam",S("earthcam.com"),"Weltweite Live-Kameras")
    +L("WebcamTaxi",S("webcamtaxi.com"),"Weltweite Webcams")
    +L("Foto-Webcam.eu",S("foto-webcam.eu"),"Hochauflösende Bilder (Alpenraum)")
    +L("Feratel",S("feratel.com"),"Tourismus-Webcams Schweiz/Österreich")
    +L("Roundshot",S("roundshot.com"),"Panorama-Webcams")
    +L("Swisswebcams",S("swisswebcams.ch"),"Webcams in der Schweiz")
    +'<h4 style="margin:12px 0 4px">Allgemeine Suche</h4>'
    +L("YouTube – Livestreams","https://www.youtube.com/results?search_query="+E("webcam live "+q)+"&sp=EgJAAQ%253D%253D","Live-Übertragungen (Link kopieren und einfügen)")
    +L("Google","https://www.google.com/search?q="+E("webcam live "+q),"Alle Treffer")
    +L("Google Bilder","https://www.google.com/search?tbm=isch&q="+E("webcam live "+q),"Bildersuche")
    +L("Google Maps","https://www.google.com/maps/search/"+E("webcam "+q),"Webcams auf der Karte")
    +'<p class="ss" style="margin-top:8px">Gefundene Webcam? Link oder Einbettungs-Code kopieren und unter «⚙️ Auswahl» einfügen – sie bleibt gespeichert.</p>';
   box.innerHTML=h;
   const fb=box.querySelector("#fd-back");if(fb)fb.onclick=()=>{const dd=camD();dd.cgone=[];camS(dd);go()};
   box.querySelectorAll("[data-addc]").forEach(b=>b.onclick=()=>{const dd=camD(),cid=b.dataset.addc,c=CAT.find(x=>x[2]===cid),id="w"+Date.now().toString(36);dd.cgone=(dd.cgone||[]).filter(x=>x!==cid);dd.list.push({id,n:c[1],u:catU(cid),l:catL(cid),o:pl.n,cat:cid});dd.sel[pl.n]=id;camS(dd);go()});
   box.querySelectorAll("[data-viewc]").forEach(b=>b.onclick=()=>{const cid=b.dataset.viewc,dd=camD();let it=camFor(pl).mine.find(x=>x.cat===cid),id=it&&it.id;if(!id){const c=CAT.find(x=>x[2]===cid);id="w"+Date.now().toString(36);dd.cgone=(dd.cgone||[]).filter(x=>x!==cid);dd.list.push({id,n:c[1],u:catU(cid),l:catL(cid),o:pl.n,cat:cid})}dd.sel[pl.n]=id;camS(dd);ov.remove();done()});
   box.querySelectorAll("[data-rmc]").forEach(b=>b.onclick=()=>{const dd=camD(),cid=b.dataset.rmc;dd.list=dd.list.filter(x=>x.cat!==cid);dd.cgone=(dd.cgone||[]).concat(cid);Object.keys(dd.sel).forEach(k=>{if(String(dd.sel[k])==="c"+cid)delete dd.sel[k]});camS(dd);go()})};
  ov.querySelector("#fd-go").onclick=go;ov.querySelector("#fd-q").onkeydown=e=>{if(e.key==="Enter")go()};ov.querySelector("#fd-x").onclick=()=>{ov.remove();done()};
  ov.onclick=e=>{if(e.target===ov){ov.remove();done()}};document.body.appendChild(ov);go()}
 function camDialog(pl,done,pre){const ov=document.createElement("div");ov.style.cssText="position:fixed;inset:0;background:#0009;z-index:9998;display:flex;align-items:center;justify-content:center;padding:12px";
  const draw=()=>{const {d,mine,cur}=camFor(pl);
   ov.innerHTML='<div style="background:var(--card);color:var(--ink);border-radius:18px;max-width:460px;width:100%;max-height:90vh;overflow:auto;padding:16px;box-shadow:0 10px 40px #0006"><h3 style="margin:0 0 8px">📹 Webcams – '+esc(pl.n)+'</h3>'+placeSel("webcam")
    +(mine.length?mine.map(c=>'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--line)"><b>'+(cur&&c.id===cur.id?"▶ ":"")+esc(c.n)+'</b><span style="display:flex;gap:4px;align-items:center">'+mvb(c.id)+'<button type="button" class="chip" data-use="'+esc(c.id)+'">anzeigen</button><button type="button" class="chip" data-del="'+esc(c.id)+'">✕</button></span></div>').join(""):'<p class="ss">Noch keine Webcam gespeichert.</p>')
    +'<h4 style="margin:14px 0 6px">＋ Webcam hinzufügen</h4><label class="ss">Name</label><input id="wc-n" placeholder="z. B. Aare Brücke" style="width:100%;padding:9px;border:1px solid var(--line);border-radius:10px;font:inherit">'
    +'<label class="ss" style="margin-top:6px;display:block">Webcam einfügen: Link, geteilter Text oder Einbettungs-Code (bei Skyline: Teilen → &lt;/&gt;)</label><textarea id="wc-u" rows="3" placeholder="Hier einfügen …" style="width:100%;padding:9px;border:1px solid var(--line);border-radius:10px;font:inherit">'+esc(pre||"")+'</textarea><div class="wlk" style="margin-top:4px"><button type="button" class="chip" id="wc-p">📋 Aus Zwischenablage einfügen</button></div>'
    +'<label style="margin-top:8px;display:flex;gap:8px;align-items:center;text-transform:none;letter-spacing:0;font-size:14px"><input type="checkbox" id="wc-a" style="width:auto;flex:none"> auch bei allen anderen Orten zeigen</label><div id="wc-m" class="ss" style="min-height:18px;margin-top:4px">Manche Webseiten erlauben kein Einbetten – dann bleibt das Feld leer, «Webcam öffnen ↗» funktioniert trotzdem.</div>'
    +'<div class="wlk"><button type="button" class="chip on" id="wc-ok">Speichern</button><button type="button" class="chip" id="wc-x">Fertig</button><a class="chip" target="_blank" rel="noopener" href="https://www.google.com/search?q='+encodeURIComponent("Webcam live "+pl.n)+'">🔎 Webcams suchen ↗</a><a class="chip" target="_blank" rel="noopener" href="https://www.windy.com/-Webcams-webcams?'+pl.lat.toFixed(3)+','+pl.lon.toFixed(3)+',10">Windy-Webcams ↗</a></div></div>';
   bindPlace(ov,"webcam");bindMv(ov,()=>mine.map(c=>c.id),ids0=>{const dd=camD(),ids=ids0.filter(id=>dd.list.some(c=>c.id===id)),pos=dd.list.map((c,i)=>mine.some(m=>m.id===c.id)?i:-1).filter(i=>i>=0);ids.forEach((id,k)=>{dd.list[pos[k]]=dd.list.find(c=>c.id===id)});
    const seen=new Set();dd.list=dd.list.filter(c=>!seen.has(c.id)&&seen.add(c.id));camS(dd);draw()});
   ov.querySelectorAll("[data-use]").forEach(b=>b.onclick=()=>{const dd=camD();dd.sel[pl.n]=b.dataset.use;camS(dd);draw()});
   ov.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{const dd=camD();if(/^c\d+$/.test(b.dataset.del)){dd.cgone=(dd.cgone||[]).concat(b.dataset.del.slice(1))}dd.list=dd.list.filter(c=>c.id!==b.dataset.del);Object.keys(dd.sel).forEach(k=>{if(dd.sel[k]===b.dataset.del)delete dd.sel[k]});camS(dd);draw()});
   ov.querySelector("#wc-ok").onclick=()=>{const p=camParse(ov.querySelector("#wc-u").value),n=ov.querySelector("#wc-n").value.trim()||p.n,u=p.u;if(!n||!camSrc(u)){ov.querySelector("#wc-m").textContent="Ich finde darin keinen Link – bitte Link oder Einbettungs-Code einfügen.";return}
    const dd=camD(),id="w"+Date.now().toString(36);dd.list.push({id,n,u,l:p.l,o:ov.querySelector("#wc-a").checked?"":pl.n});dd.sel[pl.n]=id;camS(dd);draw()};
   const pb=ov.querySelector("#wc-p");if(pb)pb.onclick=async()=>{try{const t=await navigator.clipboard.readText();ov.querySelector("#wc-u").value=t;const p=camParse(t);if(p.n&&!ov.querySelector("#wc-n").value)ov.querySelector("#wc-n").value=p.n;ov.querySelector("#wc-m").textContent=p.u?"Gefunden: "+p.u.slice(0,60):"Kein Link im Text."}catch(e){ov.querySelector("#wc-m").textContent="Einfügen nicht erlaubt – Feld lange drücken und «Einfügen» wählen."}};
   const ta=ov.querySelector("#wc-u");if(ta)ta.oninput=()=>{const p=camParse(ta.value);if(p.u&&!ov.querySelector("#wc-n").value)ov.querySelector("#wc-n").value=p.n};
   if(pre&&ta){const p=camParse(pre);const nn=ov.querySelector("#wc-n");if(nn&&!nn.value)nn.value=p.n||""}
   ov.querySelector("#wc-x").onclick=()=>{ov.remove();done()}};
  ov.onclick=e=>{if(e.target===ov){ov.remove();done()}};document.body.appendChild(ov);draw()}
 const salOrder=b=>{const o=ld("events-wangen-salsa-reihe",[]);return b.slice().sort((x,y)=>{const i=o.indexOf(x),j=o.indexOf(y);return (i<0?999:i)-(j<0?999:j)})};
 function drawSalsa(el){if(!el)return;const S=window.SALSA;
  if(!S){el.innerHTML='<p class="ss">Keine Salsa-Daten geladen.</p>';return}
  const dl=salDayList(),days=dl.map(x=>x[0]).filter(d=>!salOff.has(d)),act=salCities(),all=Array.from(new Set(S.T.map(t=>t[1]))).sort(),gone=ld("events-wangen-salsa-weg",[]),shown=salOrder(Array.from(new Set(SAL_DEF.concat(act))).filter(c=>!gone.includes(c)));
  const evs=salEvents(days,shown),last=S.L.map(s=>s.slice(0,6)).sort().pop(),lastTxt=last?last.slice(4,6)+"."+last.slice(2,4)+".20"+last.slice(0,2):"";
  if(!evs.find(e=>e.s===salSel))salSel=evs[0]?evs[0].s:null;const sel=evs.find(e=>e.s===salSel);
  const wdn=["So","Mo","Di","Mi","Do","Fr","Sa"],fd=d=>{const x=new Date(d+"T12:00");return wdn[x.getDay()]+" "+x.getDate()+"."+(x.getMonth()+1)+"."};
  let smN=0;const byDay={};evs.forEach(e=>(byDay[e.d]=byDay[e.d]||[]).push(e));
  el.innerHTML='<div class="seg">'+dl.map(x=>'<button type="button" class="chip'+(salOff.has(x[0])?"":" on")+'" data-d="'+x[0]+'">'+(x[1]==="Heute"?"Heute · ":"")+fd(x[0])+'</button>').join("")+'<button type="button" class="chip" id="sal-orte">＋ Ort / ✕</button></div>'
   +'<div class="salg"><div class="sall">'+(evs.length?Object.keys(byDay).map(d=>'<h4 class="sh">'+fd(d)+' <small>('+byDay[d].length+')</small></h4>'+byDay[d].map(e=>{const q=gq(e),mid="sm"+(++smN);return '<div class="sev'+(e.s===salSel?" on":"")+'" data-s="'+e.s+'"><div class="sev-t">'+(e.img?'<img loading="lazy" alt="" src="'+esc(e.img)+'" onerror="this.style.display=\'none\'">':'<span class="sei">💃</span>')+'<div class="sm"><div class="st">'+esc(e.title)+'</div><div class="ss">'+(e.tm?esc(e.tm)+" Uhr · ":"Zeit offen · ")+esc(e.city)+(e.p?" · "+esc(e.p):"")+'</div>'+(e.a?'<div class="ss">'+esc(e.a)+'</div>':'')+'</div></div><div class="sev-b"><a class="sbtn p" target="_blank" rel="noopener" href="'+esc(e.u)+'">salsa.ch ↗</a><a class="sbtn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(q)+'">🧭 Route</a></div><div class="sev-m"><div class="wmap" id="'+mid+'"><iframe title="Karte" loading="lazy" allowfullscreen src="'+esc(gmEmbed(q))+'"></iframe><button type="button" class="chip wfs" data-fs="'+mid+'" title="Vollbild" aria-label="Vollbild">⛶</button><a class="chip wfs wfo" target="_blank" rel="noopener" title="In Google Maps öffnen" aria-label="In Google Maps öffnen" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q)+'">↗</a></div></div></div>'}).join("")).join(""):'<p class="ss">Für diese Tage und Orte sind keine Salsa-Anlässe eingetragen.</p>')
   +'<p class="ss" style="margin-top:8px">Quelle: salsa.ch Agenda, Daten bis '+esc(lastTxt)+'.</p></div>'
   +'</div>';
  el.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{const d=b.dataset.d;salOff.has(d)?salOff.delete(d):salOff.add(d);drawSalsa(el)});
  el.querySelector("#sal-orte").onclick=()=>{const ov=document.createElement("div");ov.style.cssText="position:fixed;inset:0;background:#0009;z-index:9998;display:flex;align-items:center;justify-content:center;padding:12px";
   const draw=()=>{const g=ld("events-wangen-salsa-weg",[]),sh=salOrder(Array.from(new Set(SAL_DEF.concat(salCities()))).filter(c=>!g.includes(c))),rest=all.filter(c=>!sh.includes(c));
    ov.innerHTML='<div style="background:var(--card);color:var(--ink);border-radius:18px;max-width:440px;width:100%;max-height:90vh;overflow:auto;padding:16px;box-shadow:0 10px 40px #0006"><h3 style="margin:0 0 8px">💃 Salsa-Orte verwalten</h3>'
     +(sh.length?sh.map(c=>'<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)"><b>'+esc(c)+'</b><span style="display:flex;gap:4px;align-items:center">'+mvb(c)+'<button type="button" class="chip" data-x="'+esc(c)+'">✕</button></span></div>').join(""):'<p class="ss">Keine Orte – füge unten einen hinzu.</p>')
     +'<h4 style="margin:14px 0 6px">＋ Ort hinzufügen</h4><select id="so-n" style="width:100%;padding:9px;border:1px solid var(--line);border-radius:10px;font:inherit"><option value="">Ort wählen …</option>'+rest.map(c=>'<option>'+esc(c)+'</option>').join("")+'</select>'
     +'<div class="wlk"><button type="button" class="chip on" id="so-add">Hinzufügen</button><button type="button" class="chip" id="so-ok">Fertig</button></div></div>';
    ov.querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>{const c=b.dataset.x;localStorage.setItem("events-wangen-salsa-weg",JSON.stringify(g.concat(c)));localStorage.setItem(KSC,JSON.stringify(salCities().filter(x=>x!==c)));draw()});
    bindMv(ov,()=>sh,n=>{localStorage.setItem("events-wangen-salsa-reihe",JSON.stringify(n));draw()});
    ov.querySelector("#so-add").onclick=()=>{const v=ov.querySelector("#so-n").value;if(!v)return;localStorage.setItem("events-wangen-salsa-weg",JSON.stringify(g.filter(x=>x!==v)));localStorage.setItem(KSC,JSON.stringify(salCities().concat(v)));draw()};
    ov.querySelector("#so-ok").onclick=()=>{ov.remove();drawSalsa(el)}};
   ov.onclick=e=>{if(e.target===ov){ov.remove();drawSalsa(el)}};document.body.appendChild(ov);draw()};
  WX.bindFs(el);
  }
 // ---------- Darstellung ----------
 function render(){
  const pa=ld(KP,null),pn=pa&&pa.n||"",ev=collect(),go=ev.filter(e=>(e.me&&e.me.p)||(e.pa&&e.pa.p)),wish=ev.filter(e=>!go.includes(e)),hk=hikeList(),tr=ld(KT,{});
  const me=myName(),kf=ld("events-wangen-kino-w",[]),pl=curPlace(),plK=placeFor("karten"),plW=placeFor("webcam"),MAPS=mapsFor(plK),fv=favs();
  const C=(id,inner,cls)=>!V(id)?"":'<div class="card'+(cls?" "+cls:"")+'" data-id="'+id+'"><div class="cin">'+inner+'</div></div>';
  const sec=(t,items,more)=>items.length?'<h4 class="sh">'+t+' <small>('+items.length+')</small></h4>'+items.join("")+(more||""):"";
  const chipF=(p,home)=>'<button type="button" class="chip fv'+(p.n===pl.n?" on":"")+'" data-p="'+esc(p.n)+'"><span class="fvn">'+(home?"🏠 ":"")+esc(p.n)+'</span> <span class="fvt" data-t="'+esc(p.n)+'"></span>'+(home?"":'<i class="fvx" data-x="'+esc(p.n)+'" title="Entfernen">✕</i>')+'</button>';
  root.innerHTML='<div class="swtop"><span class="fl">⭐ Orte</span>'+chipF(WX.HOME,true)+fv.map(p=>chipF(p,false)).join("")+'<button type="button" class="chip" id="sw-addp">＋ Ort / ✕</button>'
  +'<span class="swbar"><button type="button" class="chip" id="sw-mods">🧩 Module</button><button type="button" class="chip'+(editOn?" on":"")+'" id="sw-edit">'+(editOn?"✓ Fertig":"↔️ Anordnen")+'</button>'+(editOn?'<button type="button" class="chip" id="sw-lrs">↺ Zurücksetzen</button>':'')+'</span>'
  +(editOn?'<div class="ss swhint">Am «⠿ Verschieben» ziehen · Ecke unten rechts = Grösse · 📌 = fixieren (bleibt genau dort) · ✕ = Modul ausblenden (wieder einblenden unter «🧩 Module»). Die Module rücken ohne Lücken zusammen. Das gilt nur für dich auf diesem Gerät – Daniela kann es anders anordnen.</div>':'')+'</div>'
  +'<div class="pg swg">'
  +C("wx",'<div class="wxh"><h2 class="pgh">🌤️ Wetter in '+esc(pl.n)+'</h2><span class="seg wxt"><button type="button" class="chip'+(wxDays===7?" on":"")+'" data-wd="7">7 Tage</button><button type="button" class="chip'+(wxDays===16?" on":"")+'" data-wd="16">16 Tage</button></span></div><div id="sw-main"></div>',"sw-hero")
  +C("salsa",'<h2 class="pgh">💃 Salsa-Anlässe <small class="ss">heute und Wochenende</small></h2><div id="sw-salsa"></div>')
  +customs().map(c=>C(c.id,customHtml(c))).join("")
  +C("laeden",'<h2 class="pgh">🛍️ Lieblingsläden &amp; Karten</h2><div id="sw-laeden"></div>')
  +C("plaene",'<h2 class="pgh">📅 Unsere Pläne</h2><p class="ss" style="margin:0 0 6px">Alles, was wir ausgewählt haben – '+(pn?'von mir'+(me?' ('+esc(me)+')':'')+' und von '+esc(pn):'von mir')+'.</p>'
   +(pa?'':'<p class="ss">Von Daniela ist noch kein Plan hier. Sie sendet ihren Plan unten bei «Teilen» als Link – sobald du ihn öffnest, erscheinen ihre Anlässe und Wanderungen hier.</p>')
   +(ev.length||hk.length||tr.ziel||kf.length?'':'<p class="ss">Noch nichts ausgewählt. Unter «Anlässe» mit ☆ Merken oder 📅 Ich gehe hin etwas hinzufügen – es erscheint hier automatisch.</p>')
   +sec("✅ Anlässe, zu denen wir gehen",go.slice(0,12).map(e=>evItem(e,pn)),go.length>12?'<p class="ss">… und '+(go.length-12)+' weitere</p>':"")
   +sec("⭐ Gemerkte Anlässe",wish.slice(0,8).map(e=>evItem(e,pn)),wish.length>8?'<p class="ss">… und '+(wish.length-8)+' weitere</p>':"")
   +sec("🥾 Wanderungen",hk.slice(0,6).map(x=>hikeItem(x,pn)),hk.length>6?'<p class="ss">… und '+(hk.length-6)+' weitere</p>':"")
   +(kf.length?'<h4 class="sh">🎬 Gemerkte Filme <small>('+kf.length+')</small></h4><div class="sf">'+kf.map(m=>'<a class="sfc" href="#kino">'+(m.p?'<img alt="" src="https://image.tmdb.org/t/p/w185'+esc(m.p)+'">':'<span>🎬</span>')+'<b>'+esc(m.t)+'</b></a>').join('')+'</div>':'')
   +(tr.ziel?'<h4 class="sh">✈️ Ferien</h4><div class="si"><div class="sd">✈️</div><div class="sm"><div class="st">'+esc(tr.ziel)+'</div><div class="ss">'+(tr.st?esc(fr(tr.st,tr.en)):"Reisedaten noch offen")+'</div></div></div>':"")
   +'<div class="wlk"><a class="chip" href="#anlaesse" data-v="plan">📅 Mein Plan</a><a class="chip" href="#anlaesse" data-v="wish">⭐ Merkliste</a><a class="chip" href="#anlaesse" data-v="all">🔍 Alle Anlässe</a><a class="chip" href="#wandern">🥾 Wanderungen</a><a class="chip" href="#ferien">✈️ Ferien</a></div>')
  +C("karten",'<div class="wxh"><h2 class="pgh">🗺️ Wetterkarten</h2><span class="hic"><button type="button" class="chip hmenu" id="mp-menu" aria-haspopup="true">🗺️<span class="hl"> Auswahl</span> ▾</button><button type="button" class="chip" id="mp-pl" title="Ort für die Wetterkarten" aria-label="Ort wählen">📍</button><button type="button" class="chip" id="mp-set" title="Auswahl" aria-label="Auswahl">⚙️</button></span></div><div id="mp-strip" class="wcstrip row2" data-band="1"></div>'+'<div id="sw-map" data-fill="1"></div><div class="ss capl" id="mp-cap"></div>')
  +C("webcams",'<div class="wxh"><h2 class="pgh">📹 Webcam<span class="wcon" id="wc-ortn"></span></h2><span class="hic"><button type="button" class="chip" id="wc-sun" title="Wetter neben der Webcam ein-/ausblenden" aria-label="Wetter ein- oder ausblenden">☀️</button><button type="button" class="chip" id="wc-pl" title="Ort für die Webcam" aria-label="Ort wählen">📍</button><button type="button" class="chip" id="wc-pp" title="Webcam anhalten / starten" aria-label="Webcam anhalten oder starten">⏸</button><button type="button" class="chip" id="wc-find" title="Suchen &amp; Vorschläge" aria-label="Suchen und Vorschläge">🔎</button><button type="button" class="chip" id="wc-set" title="Auswahl" aria-label="Auswahl">⚙️</button></span></div><div id="wc-strip" class="wcstrip row2" data-band="1"></div><div id="sw-wc"></div>')
  +(tr.ziel?C("fer",'<div id="sw-fer"></div>',"nest"):"")
  +C("news",(window.NewsMod?NewsMod.newsHtml():""),"nwsc")
  +C("stream",(window.NewsMod?NewsMod.streamHtml():""),"nwsc")
  +C("teilen",'<h2 class="pgh">🤝 Mit '+esc(pn||"Daniela")+' teilen</h2><p class="ss" style="margin:0 0 8px">Jeder plant auf dem eigenen Gerät. Mit dem Link sieht die andere Person deine Merkliste, deinen Plan und die Wanderungen – und ihr seht hier beide alles.'+(pa?' Zuletzt von '+esc(pn)+' übernommen: '+new Date(pa.ts).toLocaleDateString("de-CH")+'.':'')+'</p>'
   +'<label>Mein Name</label><input id="sw-me" value="'+esc(me)+'" placeholder="z. B. Beat" style="max-width:240px"><div class="wlk"><button class="chip on" id="sw-share" type="button">🔗 Meinen Plan als Link senden</button>'+(pa?'<button class="chip" id="sw-del" type="button">✕ Plan von '+esc(pn)+' entfernen</button>':'')+'</div>')
  +'</div>';
  // Wetter
  {const m=root.querySelector("#sw-main");if(m)WX.block(m,pl,{days:wxDays,open:false,pollen:true});WX.alarm(root,pl);root.querySelectorAll("[data-wd]").forEach(b=>b.onclick=()=>{wxDays=+b.dataset.wd;localStorage.setItem("events-wangen-wx-tage",String(wxDays));root.querySelectorAll("[data-wd]").forEach(x=>x.classList.toggle("on",x===b));if(m)WX.block(m,pl,{days:wxDays,open:false,pollen:true}).then(()=>{const g=root.querySelector(".swg");if(g)applyLayout()})})}
  drawSalsa(root.querySelector("#sw-salsa"));
  if(window.NewsMod){NewsMod.mountNews(root.querySelector('[data-id="news"] .cin'));NewsMod.mountStream(root.querySelector('[data-id="stream"] .cin'))}
  if(window.LAEDEN)window.LAEDEN.mini(root.querySelector("#sw-laeden"));
  // Favoriten: Temperatur in den Chips
  [WX.HOME].concat(fv).forEach(p=>{WX.forecast(p.lat,p.lon,7).then(d=>{const el=root.querySelector('.fvt[data-t="'+p.n.replace(/"/g,'\\"')+'"]');if(el&&d.current)el.textContent=WX.WMO(d.current.weather_code)[0]+" "+Math.round(d.current.temperature_2m)+"°"}).catch(()=>{})});
  root.querySelectorAll(".chip.fv").forEach(b=>b.onclick=e=>{if(e.target.dataset.x){const n=e.target.dataset.x,f=favs().filter(x=>x.n!==n);localStorage.setItem(KF,JSON.stringify(f));if(localStorage.getItem(KS)===n)localStorage.removeItem(KS);render();return}
   const n=b.dataset.p;if(n===WX.HOME.n)localStorage.removeItem(KS);else localStorage.setItem(KS,n);render()});
  // Hinzufügen / Anordnen
  root.querySelector("#sw-addp").onclick=()=>{const ov=document.createElement("div");ov.style.cssText="position:fixed;inset:0;background:#0009;z-index:9998;display:flex;align-items:center;justify-content:center;padding:12px";
   const draw=()=>{const f=favs();ov.innerHTML='<div style="background:var(--card);color:var(--ink);border-radius:18px;max-width:440px;width:100%;max-height:90vh;overflow:auto;padding:16px;box-shadow:0 10px 40px #0006"><h3 style="margin:0 0 8px">⭐ Orte verwalten</h3>'
    +'<div class="lsub" style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)"><span>🏠 '+esc(WX.HOME.n)+'</span><span class="ss">Heimatort</span></div>'
    +f.map(p=>'<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)"><b>'+esc(p.n)+'</b><span style="display:flex;gap:4px;align-items:center">'+mvb(p.n)+'<button type="button" class="chip" data-x="'+esc(p.n)+'" title="Entfernen">✕</button></span></div>').join("")
    +'<h4 style="margin:14px 0 6px">＋ Ort hinzufügen</h4><input id="pl-n" placeholder="z. B. Thun, Biel, Luzern, Peñíscola" style="width:100%;padding:9px;border:1px solid var(--line);border-radius:10px;font:inherit"><div id="pl-m" class="ss" style="min-height:18px;margin-top:4px"></div>'
    +'<div class="wlk"><button type="button" class="chip on" id="pl-add">Hinzufügen</button><button type="button" class="chip" id="pl-ok">Fertig</button></div></div>';
    ov.querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>{const n=b.dataset.x;localStorage.setItem(KF,JSON.stringify(favs().filter(x=>x.n!==n)));if(localStorage.getItem(KS)===n)localStorage.removeItem(KS);draw()});
    bindMv(ov,()=>favs().map(p=>p.n),names=>{const f0=favs();localStorage.setItem(KF,JSON.stringify(names.map(n=>f0.find(p=>p.n===n))));draw()});
    const add=async()=>{const i=ov.querySelector("#pl-n"),n=i.value.trim();if(!n)return;ov.querySelector("#pl-m").textContent="Suche …";const g=await WX.geo(n);if(!g){ov.querySelector("#pl-m").textContent="Ort «"+n+"» nicht gefunden.";return}const nm=g.n.split(",")[0],f2=favs();if(!f2.some(x=>x.n===nm))f2.push({n:nm,lat:g.lat,lon:g.lon});localStorage.setItem(KF,JSON.stringify(f2));localStorage.setItem(KS,nm);draw()};
    ov.querySelector("#pl-add").onclick=add;ov.querySelector("#pl-n").onkeydown=e=>{if(e.key==="Enter")add()};ov.querySelector("#pl-ok").onclick=()=>{ov.remove();render()}};
   ov.onclick=e=>{if(e.target===ov){ov.remove();render()}};document.body.appendChild(ov);draw()};
  root.querySelector("#sw-mods").onclick=openMods;
  root.querySelector("#sw-edit").onclick=()=>{editOn=!editOn;render()};
  const rs=root.querySelector("#sw-lrs");if(rs)rs.onclick=()=>{if(confirm("Anordnung auf Standard zurücksetzen?")){localStorage.removeItem(KLY);render()}};
  // Karte
  const drawMap=()=>{const vk=mapVis(MAPS);if(!vk.includes(mapKind))mapKind=vk[0]||"radar";const m=MAPS[mapKind];const cp=root.querySelector("#mp-cap");if(cp)cp.textContent=m[0]+" · "+plK.n;
   const ms=root.querySelector("#mp-strip");if(ms){ms.innerHTML=vk.map(k=>'<button type="button" class="chip'+(k===mapKind?" on":"")+'" data-mk="'+k+'">'+esc(MAPS[k][0])+'</button>').join("");ms.querySelectorAll("[data-mk]").forEach(b=>b.onclick=()=>{mapKind=b.dataset.mk;localStorage.setItem("events-wangen-karten-sel",mapKind);drawMap()});WX.bindBand(root)}
   const box=root.querySelector("#sw-map");if(!box)return;if(m[1]==="pollen"){WX.pollenMap(box);setTimeout(eqCards,50);return}box.innerHTML=WX.mapBox("sw-mapbox",WX.windy(m[3],m[4],m[2],m[1]),CAMH);const wm=box.querySelector(".wmap");if(wm)wm.insertAdjacentHTML("beforeend",'<a class="chip wfs wfo" target="_blank" rel="noopener" title="Gross öffnen" aria-label="Gross öffnen" href="'+esc(WX.windyPage(m[3],m[4],m[2]))+'">↗</a>');WX.bindFs(box);setTimeout(eqCards,50);const g=root.querySelector(".swg");if(g)applyLayout()};
  const mpm=root.querySelector("#mp-menu");if(mpm)mpm.onclick=e=>{e.stopPropagation();document.querySelectorAll(".mpop").forEach(x=>x.remove());const vk=mapVis(MAPS),b=mpm.getBoundingClientRect(),m=document.createElement("div");m.className="mpop";
   m.innerHTML=vk.map(k=>'<button type="button" data-k="'+k+'"'+(k===mapKind?' class="on"':'')+'>'+(k===mapKind?"✓ ":"")+esc(MAPS[k][0])+'</button>').join("")+'<hr><a target="_blank" rel="noopener" href="'+esc(WX.mbMap(plK.lat,plK.lon))+'">meteoblue ↗</a><a target="_blank" rel="noopener" href="'+esc(WX.windyPage(plK.lat,plK.lon,8))+'">Windy ↗</a>';
   m.style.top=(b.bottom+6)+"px";m.style.right=Math.max(8,innerWidth-b.right)+"px";document.body.appendChild(m);
   m.querySelectorAll("[data-k]").forEach(x=>x.onclick=()=>{mapKind=x.dataset.k;localStorage.setItem("events-wangen-karten-sel",mapKind);m.remove();drawMap()});
   setTimeout(()=>document.addEventListener("click",function f(){m.remove();document.removeEventListener("click",f)}),0)};
  drawMap();const mps=root.querySelector("#mp-set");if(mps)mps.onclick=()=>mapDialog(MAPS,()=>drawMap(),plK);
  // Webcam
  drawCam(root.querySelector("#sw-wc"),plW,tr);
  const fb=root.querySelector("#wc-find");if(fb)fb.onclick=()=>findDialog(plW,()=>{drawCam(root.querySelector("#sw-wc"),plW,tr)});
  const sun=root.querySelector("#wc-sun");if(sun){const u=()=>{sun.style.opacity=camWx()?"1":".45";sun.title=camWx()?"Wetter ausblenden":"Wetter einblenden"};u();sun.onclick=()=>{const on=!camWx();localStorage.setItem("events-wangen-wc-wetter",on?"1":"0");u();const g=root.querySelector("#sw-wc .wcg");if(!g){drawCam(root.querySelector("#sw-wc"),plW,tr);return}
    g.classList.toggle("wcg1",!on);const old=g.querySelector(".wcw");if(old)old.remove();if(on){g.insertAdjacentHTML("beforeend",'<div class="wcw" id="wc-wx"><p class="ss">Wetter wird geladen …</p></div>');wcWeather(g.querySelector("#wc-wx"),plW)}setTimeout(eqCards,50)}}
  const wpl=root.querySelector("#wc-pl");if(wpl)wpl.onclick=()=>placeDialog("webcam");const mpl=root.querySelector("#mp-pl");if(mpl)mpl.onclick=()=>placeDialog("karten");
  const pp=root.querySelector("#wc-pp");if(pp){const upd=()=>{pp.textContent=camPlay()?"⏸":"▶"};upd();pp.onclick=()=>{localStorage.setItem(KSTOP,camPlay()?"1":"0");upd();drawCam(root.querySelector("#sw-wc"),plW,tr)}}
  const wcs=root.querySelector("#wc-set");if(wcs)wcs.onclick=()=>camDialog(plW,()=>{drawCam(root.querySelector("#sw-wc"),plW,tr)});
  // Ferien
  if(tr.ziel)WX.ferien(root.querySelector("#sw-fer"),tr);
  // Bedienung
  root.querySelectorAll("a[data-v]").forEach(a=>a.onclick=()=>setTimeout(()=>{if(window.setAnlassView)window.setAnlassView(a.dataset.v)},0));
  const mi=root.querySelector("#sw-me")||document.createElement("input");mi.onchange=()=>{localStorage.setItem(KN,mi.value.trim());render()};
  (root.querySelector("#sw-share")||{}).onclick=async()=>{const n=mi.value.trim();if(n)localStorage.setItem(KN,n);const u=await shareLink();const t="Mein Plan aus dem Eventsplaner (Anlässe, Wanderungen, Ferien) – öffnen und alles ist bei dir sichtbar:\n"+u;
   try{if(navigator.share){await navigator.share({text:t});return}}catch(e){}
   try{await navigator.clipboard.writeText(t);toast("Link kopiert – jetzt in WhatsApp o. Ä. einfügen")}catch(e){prompt("Link kopieren:",t)}};
  const dl=root.querySelector("#sw-del");if(dl)dl.onclick=()=>{localStorage.removeItem(KP);render()};
  initLayout();eqCards();setTimeout(eqCards,600);setTimeout(eqCards,2500);
 }
 const css=document.createElement("style");css.textContent=`
 .sw-hero{background:linear-gradient(135deg,var(--card),var(--bg))}
 .sh{margin:14px 0 4px;font-size:15px}.sh small{color:var(--mut);font-weight:500}
 .si{display:flex;gap:12px;padding:9px 0;border-bottom:1px solid var(--line);align-items:flex-start}.si:last-of-type{border-bottom:0}
 .sd{flex:0 0 46px;text-align:center;background:var(--bg);border-radius:12px;padding:5px 0;font-size:20px;line-height:1.1}.sd b{display:block;font-size:19px}.sd small{color:var(--mut);font-size:11px;text-transform:uppercase}
 .sm{min-width:0;flex:1}.st{font-weight:700}.st a{color:var(--aare2);text-decoration:none}.ss{font-size:13px;color:var(--mut)}
 .sb{display:inline-block;border-radius:999px;padding:1px 9px;font-size:12px;font-weight:600;margin:3px 4px 0 0;background:var(--bg);border:1px solid var(--line)}.sb.p{background:#2e9e6226;border-color:#2e9e6266}.sb.w{background:#f2a93b26;border-color:#f2a93b66}
 .sf{display:flex;gap:10px;overflow-x:auto;padding:4px 0}.sfc{flex:0 0 84px;text-decoration:none;color:var(--ink);font-size:12px;text-align:center}.sfc img{width:84px;height:126px;object-fit:cover;border-radius:10px;display:block;margin-bottom:4px}.sfc span{display:grid;place-items:center;width:84px;height:126px;border-radius:10px;background:var(--bg);font-size:30px}
 html[data-skin=nacht] .st a{color:#7cc7ff}
 .wxh{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}.wxh .pgh{margin:0}.wxt .chip{padding:5px 12px}.wcm iframe{width:100%;border:0;display:block}.wcs{margin-bottom:6px}.wxl2{margin-top:4px}
 .mvb{padding:4px 9px!important;min-width:0;font-size:13px}
 .wfs-t{top:8px!important;bottom:auto!important;right:8px}
 .wcstrip{flex:1 1 140px;min-width:0;display:flex;gap:6px;align-items:center;overflow-x:auto;flex-wrap:nowrap;scrollbar-width:none;cursor:grab;justify-content:flex-start;padding:2px 0}.wcstrip::-webkit-scrollbar{display:none}.wcstrip>*{flex:0 0 auto;white-space:nowrap}.wcstrip .wcn{font-size:15px;color:var(--ink)}
 .hic{display:flex;gap:6px}.hic .chip{width:40px;height:40px;padding:0;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:18px}
 .wcstrip.row2{flex:none;width:100%;margin:6px 0 8px;height:46px;min-height:46px;box-sizing:border-box}.wcstrip.row2+#sw-wc,#sw-map{margin-top:0}.capl{margin:6px 0 0;min-height:18px}
 .wmap .wfs{width:40px;height:40px;padding:0!important;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:20px;line-height:1}.wmap .wfo{right:56px!important;text-decoration:none}
 .wcempty{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:6px;padding:18px;border-radius:14px;border:1px dashed var(--line);background:linear-gradient(160deg,var(--bg),var(--card))}.wcempty .wce-i{font-size:42px;line-height:1}.wcempty p{max-width:320px;margin:0 0 6px}
 .hic .hmenu{width:auto;height:40px;border-radius:20px;padding:0 14px;font-size:14px;white-space:nowrap}.mpop{position:fixed;z-index:9999;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:14px;box-shadow:0 10px 30px #0004;padding:6px;min-width:190px;display:flex;flex-direction:column}.mpop>*{padding:10px 12px;border:0;background:none;text-align:left;font:inherit;color:inherit;border-radius:10px;cursor:pointer;text-decoration:none}.mpop>*:hover,.mpop .on{background:var(--bg)}.mpop hr{width:100%;border:0;border-top:1px solid var(--line);margin:4px 0;padding:0;height:0}
 .wcg{display:grid;grid-template-columns:minmax(0,1fr) 168px;gap:12px;align-items:start}.wcl{min-width:0}.wcw{min-width:0;background:none;border:0;border-left:1px solid var(--line);border-radius:0;padding:0 0 0 12px;height:100%;box-sizing:border-box}.wcw-h{display:flex;align-items:center;gap:8px}.wcw-i{font-size:28px;line-height:1}.wcw-t{font-size:22px}.wcg1{grid-template-columns:minmax(0,1fr)}.wcw-p{margin:4px 0 6px;font-weight:600}.wcw-d{display:flex;flex-direction:column;gap:2px}.wcr{display:grid;grid-template-columns:34px 22px 1fr auto;gap:4px;align-items:center;padding:3px 6px;border-radius:8px;font-size:12.5px}.wcr.td{background:#0e7c8622;color:var(--ink);font-weight:600}.wcr .i{font-size:18px}.wcr small{opacity:.7}.wcr .r{font-size:11px;opacity:.85}
 @media (max-width:719px){.wcg{grid-template-columns:minmax(0,1fr)}.wcw{height:auto;padding:6px 0 0;border:0}.wcw-d{flex-direction:row;overflow-x:auto;gap:6px;scrollbar-width:none;cursor:grab}.wcw-d::-webkit-scrollbar{display:none}.wcr{flex:0 0 58px;grid-template-columns:1fr;justify-items:center;gap:2px;padding:6px 4px;border:1px solid var(--line);text-align:center}.wcr.td{border-color:var(--aare);background:#0e7c8622}}
 .wcon{font-weight:600;opacity:.7;margin-left:6px;font-size:.8em}
 #wc-strip{gap:8px;align-items:center}
 .wth{position:relative;flex:0 0 auto;width:42px;height:42px;padding:0;border-radius:11px;border:2px solid var(--line,#d6e4e2);background:var(--card);overflow:hidden;cursor:pointer}
 .wth img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;z-index:1}
 .wth .wtf{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:18px;opacity:.5}
 .wth.wlink{text-decoration:none;color:var(--ink);background:var(--card);opacity:.95}
 .wth .wtk{position:absolute;left:0;right:0;bottom:1px;text-align:center;font-size:9px;font-weight:700;z-index:2}
 .wth.wlink .wtf{font-size:17px;top:-6px}
 .wth.on{border-color:var(--pri,#0f7f87);box-shadow:0 0 0 2px var(--pri,#0f7f87)}
 .wth .cstar{position:absolute;right:0;top:0;margin:0;z-index:2;color:#fff;text-shadow:0 0 3px #000,0 0 2px #000;font-size:13px;line-height:1;opacity:1;padding:1px 2px 4px 4px}.wth .cstar:hover{transform:scale(1.2)}

 .cstar{margin-left:8px;font-size:16px;line-height:1;opacity:.75;padding:2px}.chip.on .cstar{opacity:1}.cstar:hover{opacity:1}
 .wlive{display:flex;justify-content:center;margin-top:8px;text-decoration:none;font-weight:700;padding:10px 14px}
 .wblk{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;padding:16px;background:var(--card);color:var(--ink);font-size:13px}.wblk b{font-size:15px}.wblk span{max-width:320px;opacity:.85}.wblk a{text-decoration:none}
 .salg{margin-top:8px}.sall{min-width:0}.salg .sev{display:grid;grid-template-columns:minmax(0,1fr) 260px;grid-template-areas:"t m" "b m";gap:6px 10px;align-items:start}.sev-t{grid-area:t;min-width:0;display:flex;gap:10px}.sev-b{grid-area:b;display:flex;gap:6px;flex-wrap:wrap}.sev-m{grid-area:m;min-width:0;align-self:stretch}.sev-m .wmap{height:100%;min-height:150px}.sev-m iframe{width:100%;height:100%;min-height:150px;border:0;display:block}.sbtn{display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:0 14px;height:34px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:13px;font-weight:600;text-decoration:none;white-space:nowrap}.sbtn.p{background:var(--aare);border-color:var(--aare);color:#fff}
 .salm iframe{width:100%;height:340px;border:0;border-radius:12px;background:var(--bg);display:block}
 .sev{display:flex;gap:10px;padding:8px;border:1px solid var(--line);border-radius:12px;margin:6px 0;background:var(--bg)}.sev.on{border-color:var(--aare);box-shadow:0 0 0 2px #0e7c8633}
 .sev img,.sev .sei{flex:0 0 76px;width:76px;height:76px;object-fit:cover;border-radius:10px;background:var(--card)}.sev .sei{display:grid;place-items:center;font-size:30px}
 .swt .swx{border:1px solid var(--line);background:var(--card);border-radius:999px;cursor:pointer;padding:3px 8px;opacity:.7}

 #pg-start .swtop{max-width:1500px;margin:0 auto;padding:8px 12px 4px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}
 .swtop .fl{font-weight:800;color:var(--aare2)}html[data-skin=nacht] .swtop .fl{color:var(--ink)}
 .swtop .chip.fv{font-size:15px;padding:7px 13px;font-weight:700}.swtop .fvt{font-weight:500;opacity:.85}.swtop .fvx{display:none;font-style:normal;margin-left:6px;opacity:.7}
 .swtop:has(.swhint) .fvx{display:inline}
 .swbar{margin-left:auto;display:flex;gap:6px}.swhint{flex:1 0 100%}
 @media (max-width:719px){.hic{gap:4px}.hic .chip{width:34px;height:34px;font-size:15px}.hic .hmenu{padding:0 10px;height:34px;width:auto}.hic .hmenu .hl{display:none}.salg .sev{grid-template-columns:minmax(0,1fr) 112px;grid-template-areas:"t m" "b m";padding:8px;margin:6px 0;gap:6px 8px}.sev img,.sev .sei{flex-basis:44px;width:44px;height:44px;font-size:22px}.sev .st{font-size:14px;line-height:1.25}.sev-m{align-self:start;width:112px;height:112px}.sev-m .wmap,.sev-m iframe{height:112px;min-height:0;width:112px}.sev-m .wfo{display:none}.sev-m .wfs{width:30px;height:30px;font-size:14px;right:4px;bottom:4px}.sev-b{display:grid;grid-template-columns:1fr 1fr}.sbtn{padding:0 8px;height:32px;font-size:12.5px}}
 @media (max-width:719px){#pg-start .swtop,#sw-salsa>.seg:first-child{flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;touch-action:pan-x}#pg-start .swtop::-webkit-scrollbar,#sw-salsa>.seg:first-child::-webkit-scrollbar{display:none}#pg-start .swtop>*,#sw-salsa>.seg:first-child>*{flex:0 0 auto;white-space:nowrap}#pg-start .swtop:has(.swhint){flex-wrap:wrap}#pg-start .swtop:has(.swhint)>*{flex:0 1 auto}#pg-start .swtop .swhint{flex:1 0 100%;white-space:normal}.swbar{margin-left:0}}
 html[data-view=mobil] #pg-start .swtop,html[data-view=mobil] #sw-salsa>.seg:first-child{flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;touch-action:pan-x}html[data-view=mobil] #pg-start .swtop::-webkit-scrollbar,html[data-view=mobil] #sw-salsa>.seg:first-child::-webkit-scrollbar{display:none}html[data-view=mobil] #pg-start .swtop>*,html[data-view=mobil] #sw-salsa>.seg:first-child>*{flex:0 0 auto;white-space:nowrap}html[data-view=mobil] #pg-start .swtop:has(.swhint){flex-wrap:wrap}html[data-view=mobil] .swbar{margin-left:0}

 #pg-start .pg.swg{max-width:1500px!important;display:grid!important;grid-template-columns:repeat(12,minmax(0,1fr))!important;grid-auto-rows:8px;grid-auto-flow:row dense;gap:0!important;align-items:stretch!important}
 #pg-start .swg>.card{margin:3px!important;position:relative;min-width:0;box-sizing:border-box}
 .swg .cin{display:flow-root}.swg .card.man{overflow:hidden}.swg .card.man>.cin{height:100%;overflow:auto}
 .swg .card.nest .card{box-shadow:none;padding:0;margin:0;background:none}
 .swg .swt,.swg .swr{display:none}
 .swg.edit>.card{outline:2px dashed var(--aare);outline-offset:-2px}
 .swg.edit .swt{display:flex;position:absolute;top:6px;right:6px;gap:4px;z-index:5}
 .swt .swh{background:var(--aare);color:#fff;border-radius:999px;padding:4px 11px;font-size:13px;font-weight:700;cursor:grab;touch-action:none;user-select:none}
 .swt .swp{border:1px solid var(--line);background:var(--card);border-radius:999px;cursor:pointer;padding:3px 8px;opacity:.6}
 .swg.edit>.card.pin{outline-style:solid}.swg.edit>.card.pin .swp{opacity:1;background:#f2a93b44;border-color:#f2a93b}
 .swg.edit>.card.pin .swh,.swg.edit>.card.pin .swr{display:none}
 .swg.edit .swr{display:block;position:absolute;right:0;bottom:0;width:26px;height:26px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 50%,var(--aare) 50%);border-radius:0 0 var(--r) 0;z-index:5}
 .swg.edit>.card.drag{z-index:50;opacity:.85;box-shadow:0 14px 40px #0006}
 #pg-start .pg.swg.swm{display:block!important}.swg.swm>.card{grid-column:auto!important;grid-row:auto!important}.swg.swm .swr,.swg.swm .swp{display:none!important}
 .swg.swm>.card.man{overflow:visible}.swg.swm>.card.man>.cin{height:auto;overflow:visible}
`;
 document.head.appendChild(css);
 importHash().then(()=>{});
 window.addEventListener("seite",e=>{if(e.detail==="start")render()});
 if(!root.hidden)render();
 // Vom Handy «Teilen» → Kompass: geteilte Webcam direkt übernehmen
 try{const q=new URLSearchParams(location.search),sh=[q.get("title"),q.get("text"),q.get("url")].filter(Boolean).join(" ");
  if(sh&&/https?:\/\//.test(sh)){history.replaceState(null,"",location.pathname+"#start");const open=()=>{const pl=placeFor("webcam");camDialog(pl,()=>{if(!root.hidden)render()},sh)};setTimeout(open,700)}}catch(e){}
})();
