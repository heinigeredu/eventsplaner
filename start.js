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
 let mapKind="radar";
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
 const curPlace=()=>{const n=localStorage.getItem(KS);return favs().find(f=>f.n===n)||WX.HOME};
 const mapsFor=p=>({radar:["🌧️ Regenradar","rain",8,p.lat,p.lon],wind:["💨 Wind","wind",8,p.lat,p.lon],temp:["🌡️ Temperatur","temp",8,p.lat,p.lon],clouds:["☁️ Wolken","clouds",8,p.lat,p.lon],eu:["🇪🇺 Europa (Wind)","wind",4,49,10],eur:["🇪🇺 Europa (Regen)","rain",4,49,10]});
 // ---------- Anordnung (verschieben, Grösse, fixieren) – nur für diese Person auf diesem Gerät ----------
 const DEFL={wx:{w:12},plaene:{w:6},karten:{w:6},webcams:{w:6},teilen:{w:6},fer:{w:12}};
 let editOn=false,ro=null;
 const lay=()=>{const l=ld(KLY,null);return l&&l.c?l:{c:{},o:[]}};
 const lsave=l=>{try{localStorage.setItem(KLY,JSON.stringify(l))}catch(e){}};
 const cfg=(l,id)=>Object.assign({w:(DEFL[id]||{w:6}).w,h:0,pin:0,x:0,y:0},l.c[id]||{});
 const isMob=()=>window.matchMedia("(max-width:719px)").matches||document.documentElement.dataset.view==="mobil";
 function autoRows(card){const cin=card.querySelector(".cin"),cs=getComputedStyle(card);return Math.max(4,Math.ceil((cin.offsetHeight+parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom)+8)/8))}
 function place1(card,l){const id=card.dataset.id,s=cfg(l,id),man=s.h>0;
  card.classList.toggle("man",man);card.classList.toggle("pin",!!s.pin);
  const rows=man?s.h:autoRows(card);
  card.style.gridColumn=(s.pin&&s.x?Math.min(s.x,13-s.w)+" / ":"")+"span "+s.w;
  card.style.gridRow=(s.pin&&s.y?s.y+" / ":"")+"span "+rows;
  const f=card.querySelector("[data-fill]");if(f){const fr=f.querySelector("iframe");if(fr){if(man&&!isMob()){const cr=card.getBoundingClientRect(),mr=f.getBoundingClientRect();fr.style.height=Math.max(200,Math.round(cr.bottom-mr.top-78))+"px"}else fr.style.height="380px"}}}
 function applyLayout(){const grid=root.querySelector(".swg");if(!grid)return;const l=lay();
  grid.classList.toggle("swm",isMob());grid.classList.toggle("edit",editOn);
  const cards=[...grid.children],pos=id=>{const i=l.o.indexOf(id);return i<0?99+Object.keys(DEFL).indexOf(id):i};
  cards.sort((a,b)=>pos(a.dataset.id)-pos(b.dataset.id)).forEach(c=>grid.appendChild(c));
  cards.forEach(c=>place1(c,l))}
 function buildTools(grid){grid.querySelectorAll(".card").forEach(card=>{
  const t=document.createElement("div");t.className="swt";t.innerHTML='<span class="swh" title="Ziehen zum Verschieben">⠿ Verschieben</span><button type="button" class="swp" title="Fixieren / lösen">📌</button>';
  card.appendChild(t);const r=document.createElement("div");r.className="swr";r.title="Ziehen = Grösse ändern, Doppelklick = automatische Höhe";card.appendChild(r);
  t.querySelector(".swp").onclick=()=>togglePin(card);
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
 window.addEventListener("resize",()=>{if(!root.hidden)applyLayout()});
 // ---------- Darstellung ----------
 function render(){
  const pa=ld(KP,null),pn=pa&&pa.n||"",ev=collect(),go=ev.filter(e=>(e.me&&e.me.p)||(e.pa&&e.pa.p)),wish=ev.filter(e=>!go.includes(e)),hk=hikeList(),tr=ld(KT,{});
  const me=myName(),kf=ld("events-wangen-kino-w",[]),pl=curPlace(),MAPS=mapsFor(pl),fv=favs();
  const C=(id,inner,cls)=>'<div class="card'+(cls?" "+cls:"")+'" data-id="'+id+'"><div class="cin">'+inner+'</div></div>';
  const sec=(t,items,more)=>items.length?'<h4 class="sh">'+t+' <small>('+items.length+')</small></h4>'+items.join("")+(more||""):"";
  const chipF=(p,home)=>'<button type="button" class="chip fv'+(p.n===pl.n?" on":"")+'" data-p="'+esc(p.n)+'"><span class="fvn">'+(home?"🏠 ":"")+esc(p.n)+'</span> <span class="fvt" data-t="'+esc(p.n)+'"></span>'+(home?"":'<i class="fvx" data-x="'+esc(p.n)+'" title="Entfernen">✕</i>')+'</button>';
  root.innerHTML='<div class="swtop"><span class="fl">⭐ Orte</span>'+chipF(WX.HOME,true)+fv.map(p=>chipF(p,false)).join("")+'<button type="button" class="chip" id="sw-addp">＋ Ort</button>'
  +'<span class="swbar"><button type="button" class="chip'+(editOn?" on":"")+'" id="sw-edit">'+(editOn?"✓ Fertig":"🧩 Anordnen")+'</button>'+(editOn?'<button type="button" class="chip" id="sw-lrs">↺ Zurücksetzen</button>':'')+'</span>'
  +(editOn?'<div class="ss swhint">Am «⠿ Verschieben» ziehen · Ecke unten rechts = Grösse · 📌 = fixieren (bleibt genau dort). Die Module rücken ohne Lücken zusammen. Das gilt nur für dich auf diesem Gerät – Daniela kann es anders anordnen.</div>':'')+'</div>'
  +'<div class="pg swg">'
  +C("wx",'<h2 class="pgh">🌤️ Wetter in '+esc(pl.n)+'</h2><div id="sw-main"></div>',"sw-hero")
  +C("plaene",'<h2 class="pgh">📅 Unsere Pläne</h2><p class="ss" style="margin:0 0 6px">Alles, was wir ausgewählt haben – '+(pn?'von mir'+(me?' ('+esc(me)+')':'')+' und von '+esc(pn):'von mir')+'.</p>'
   +(pa?'':'<p class="ss">Von Daniela ist noch kein Plan hier. Sie sendet ihren Plan unten bei «Teilen» als Link – sobald du ihn öffnest, erscheinen ihre Anlässe und Wanderungen hier.</p>')
   +(ev.length||hk.length||tr.ziel||kf.length?'':'<p class="ss">Noch nichts ausgewählt. Unter «Anlässe» mit ☆ Merken oder 📅 Ich gehe hin etwas hinzufügen – es erscheint hier automatisch.</p>')
   +sec("✅ Anlässe, zu denen wir gehen",go.slice(0,12).map(e=>evItem(e,pn)),go.length>12?'<p class="ss">… und '+(go.length-12)+' weitere</p>':"")
   +sec("⭐ Gemerkte Anlässe",wish.slice(0,8).map(e=>evItem(e,pn)),wish.length>8?'<p class="ss">… und '+(wish.length-8)+' weitere</p>':"")
   +sec("🥾 Wanderungen",hk.slice(0,6).map(x=>hikeItem(x,pn)),hk.length>6?'<p class="ss">… und '+(hk.length-6)+' weitere</p>':"")
   +(kf.length?'<h4 class="sh">🎬 Gemerkte Filme <small>('+kf.length+')</small></h4><div class="sf">'+kf.map(m=>'<a class="sfc" href="#kino">'+(m.p?'<img alt="" src="https://image.tmdb.org/t/p/w185'+esc(m.p)+'">':'<span>🎬</span>')+'<b>'+esc(m.t)+'</b></a>').join('')+'</div>':'')
   +(tr.ziel?'<h4 class="sh">✈️ Ferien</h4><div class="si"><div class="sd">✈️</div><div class="sm"><div class="st">'+esc(tr.ziel)+'</div><div class="ss">'+(tr.st?esc(fr(tr.st,tr.en)):"Reisedaten noch offen")+'</div></div></div>':"")
   +'<div class="wlk"><a class="chip" href="#anlaesse" data-v="plan">📅 Mein Plan</a><a class="chip" href="#anlaesse" data-v="wish">⭐ Merkliste</a><a class="chip" href="#anlaesse" data-v="all">🔍 Alle Anlässe</a><a class="chip" href="#wandern">🥾 Wanderungen</a><a class="chip" href="#ferien">✈️ Ferien</a></div>')
  +C("karten",'<h2 class="pgh">🗺️ Wetterkarten <small class="ss">'+esc(pl.n)+'</small></h2><div class="seg" id="sw-mt">'+Object.keys(MAPS).map(k=>'<button class="chip'+(k===mapKind?" on":"")+'" data-m="'+k+'">'+MAPS[k][0]+'</button>').join("")+'</div><div id="sw-map" data-fill="1" style="margin-top:10px"></div><div class="wlk"><a class="chip" target="_blank" rel="noopener" href="'+esc(WX.mbMap(pl.lat,pl.lon))+'">meteoblue Karten</a><a class="chip" target="_blank" rel="noopener" href="'+esc(WX.windyPage(pl.lat,pl.lon,8))+'">Windy gross</a></div>')
  +C("webcams",'<h2 class="pgh">📹 Webcams</h2><p class="ss" style="margin:0">Live-Bilder aus der Region'+(tr.ziel?' und vom Ferienort «'+esc(tr.ziel)+'»':'')+'.</p><div id="sw-wc"></div>')
  +(tr.ziel?C("fer",'<div id="sw-fer"></div>',"nest"):"")
  +C("teilen",'<h2 class="pgh">🤝 Mit '+esc(pn||"Daniela")+' teilen</h2><p class="ss" style="margin:0 0 8px">Jeder plant auf dem eigenen Gerät. Mit dem Link sieht die andere Person deine Merkliste, deinen Plan und die Wanderungen – und ihr seht hier beide alles.'+(pa?' Zuletzt von '+esc(pn)+' übernommen: '+new Date(pa.ts).toLocaleDateString("de-CH")+'.':'')+'</p>'
   +'<label>Mein Name</label><input id="sw-me" value="'+esc(me)+'" placeholder="z. B. Beat" style="max-width:240px"><div class="wlk"><button class="chip on" id="sw-share" type="button">🔗 Meinen Plan als Link senden</button>'+(pa?'<button class="chip" id="sw-del" type="button">✕ Plan von '+esc(pn)+' entfernen</button>':'')+'</div>')
  +'</div>';
  // Wetter
  WX.block(root.querySelector("#sw-main"),pl,{days:7,open:false});
  // Favoriten: Temperatur in den Chips
  [WX.HOME].concat(fv).forEach(p=>{WX.forecast(p.lat,p.lon,7).then(d=>{const el=root.querySelector('.fvt[data-t="'+p.n.replace(/"/g,'\\"')+'"]');if(el&&d.current)el.textContent=WX.WMO(d.current.weather_code)[0]+" "+Math.round(d.current.temperature_2m)+"°"}).catch(()=>{})});
  root.querySelectorAll(".chip.fv").forEach(b=>b.onclick=e=>{if(e.target.dataset.x){const n=e.target.dataset.x,f=favs().filter(x=>x.n!==n);localStorage.setItem(KF,JSON.stringify(f));if(localStorage.getItem(KS)===n)localStorage.removeItem(KS);render();return}
   const n=b.dataset.p;if(n===WX.HOME.n)localStorage.removeItem(KS);else localStorage.setItem(KS,n);render()});
  // Hinzufügen / Anordnen
  root.querySelector("#sw-addp").onclick=async()=>{const n=prompt("Ort hinzufügen (z. B. Thun, Biel, Luzern):");if(!n||!n.trim())return;const g=await WX.geo(n.trim());if(!g){toast("Ort «"+n.trim()+"» nicht gefunden.");return}const nm=g.n.split(",")[0],f=favs();if(!f.some(x=>x.n===nm))f.push({n:nm,lat:g.lat,lon:g.lon});localStorage.setItem(KF,JSON.stringify(f));localStorage.setItem(KS,nm);render()};
  root.querySelector("#sw-edit").onclick=()=>{editOn=!editOn;render()};
  const rs=root.querySelector("#sw-lrs");if(rs)rs.onclick=()=>{if(confirm("Anordnung auf Standard zurücksetzen?")){localStorage.removeItem(KLY);render()}};
  // Karte
  const drawMap=()=>{const m=MAPS[mapKind];const box=root.querySelector("#sw-map");box.innerHTML=WX.mapBox("sw-mapbox",WX.windy(m[3],m[4],m[2],m[1]),380);WX.bindFs(box);root.querySelectorAll("#sw-mt .chip").forEach(b=>b.classList.toggle("on",b.dataset.m===mapKind));const g=root.querySelector(".swg");if(g)applyLayout()};
  drawMap();root.querySelectorAll("#sw-mt .chip").forEach(b=>b.onclick=()=>{mapKind=b.dataset.m;drawMap()});
  // Webcams
  const wcEl=root.querySelector("#sw-wc");wcEl.innerHTML='<h4 class="sh">Region '+esc(pl.n)+'</h4>'+WX.links(WX.webcams(pl.n+" Region",pl.lat,pl.lon));
  if(tr.ziel)WX.geo(tr.ziel).then(g=>{if(g)wcEl.innerHTML+='<h4 class="sh">Ferienort '+esc(g.n)+'</h4>'+WX.links(WX.webcams(g.n,g.lat,g.lon))});
  // Ferien
  if(tr.ziel)WX.ferien(root.querySelector("#sw-fer"),tr);
  // Bedienung
  root.querySelectorAll("a[data-v]").forEach(a=>a.onclick=()=>setTimeout(()=>{if(window.setAnlassView)window.setAnlassView(a.dataset.v)},0));
  const mi=root.querySelector("#sw-me");mi.onchange=()=>{localStorage.setItem(KN,mi.value.trim());render()};
  root.querySelector("#sw-share").onclick=async()=>{const n=mi.value.trim();if(n)localStorage.setItem(KN,n);const u=await shareLink();const t="Mein Plan aus dem Eventsplaner (Anlässe, Wanderungen, Ferien) – öffnen und alles ist bei dir sichtbar:\n"+u;
   try{if(navigator.share){await navigator.share({text:t});return}}catch(e){}
   try{await navigator.clipboard.writeText(t);toast("Link kopiert – jetzt in WhatsApp o. Ä. einfügen")}catch(e){prompt("Link kopieren:",t)}};
  const dl=root.querySelector("#sw-del");if(dl)dl.onclick=()=>{localStorage.removeItem(KP);render()};
  initLayout();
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
 #pg-start .swtop{max-width:1500px;margin:0 auto;padding:8px 12px 4px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}
 .swtop .fl{font-weight:800;color:var(--aare2)}html[data-skin=nacht] .swtop .fl{color:var(--ink)}
 .swtop .chip.fv{font-size:15px;padding:7px 13px;font-weight:700}.swtop .fvt{font-weight:500;opacity:.85}.swtop .fvx{display:none;font-style:normal;margin-left:6px;opacity:.7}
 .swtop:has(.swhint) .fvx{display:inline}
 .swbar{margin-left:auto;display:flex;gap:6px}.swhint{flex:1 0 100%}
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
})();
