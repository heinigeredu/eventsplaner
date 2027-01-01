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
 const MAPS={radar:["🌧️ Regenradar","rain",8,WX.HOME.lat,WX.HOME.lon],wind:["💨 Wind","wind",8,WX.HOME.lat,WX.HOME.lon],temp:["🌡️ Temperatur","temp",8,WX.HOME.lat,WX.HOME.lon],clouds:["☁️ Wolken","clouds",8,WX.HOME.lat,WX.HOME.lon],eu:["🇪🇺 Europa (Wind)","wind",4,49,10],eur:["🇪🇺 Europa (Regen)","rain",4,49,10]};
 // ---------- Gemeinsame Pläne ----------
 function collect(){
  const me=ld(KM,{}),pa=ld(KP,null),out={};
  for(const k in me){const o=me[k];if(!o||!o.snap)continue;out[k]={snap:o.snap,me:{w:o.w,p:o.p},pa:null}}
  if(pa&&pa.m)for(const k in pa.m){const o=pa.m[k];if(!o||!o.snap)continue;(out[k]=out[k]||{snap:o.snap,me:null,pa:null}).pa={w:o.w,p:o.p}}
  const t=today();return Object.entries(out).map(([k,v])=>Object.assign({key:k},v)).filter(e=>(e.snap.d2||e.snap.d1)>=t).sort((a,b)=>a.snap.d1.localeCompare(b.snap.d1))}
 function who(e,pn){const r=[];const f=(m,n)=>{if(!m)return;if(m.p)r.push('<span class="sb p">✅ '+esc(n)+'</span>');else if(m.w)r.push('<span class="sb w">⭐ '+esc(n)+'</span>')};f(e.me,myName()||"Ich");f(e.pa,pn);return r.join("")}
 function evItem(e,pn){const s=e.snap,u=s.src&&s.src[0]&&s.src[0].u;
  return '<div class="si"><div class="sd"><b>'+esc(new Date(s.d1+"T12:00").getDate())+'</b><small>'+esc(new Date(s.d1+"T12:00").toLocaleDateString("de-CH",{month:"short"}))+'</small></div><div class="sm"><div class="st">'+(u?'<a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(s.title)+'</a>':esc(s.title))+'</div><div class="ss">'+esc(fr(s.d1,s.d2||s.d1))+(s.t1?" · "+esc(s.t1):"")+" · "+esc(s.place||"")+'</div><div>'+who(e,pn)+'</div></div></div>'}
 function hikeList(){const M=ld(KH,{}),H=(window.HIKES||[]),by={};H.forEach(h=>by[h.u]=h);const own=ld("events-wangen-hike-own",[]);own.forEach(h=>by[h.u]=h);
  return Object.keys(M).filter(u=>(M[u].w||M[u].p)&&!M[u].g).map(u=>({u,h:by[u],f:M[u]})).filter(x=>x.h)}
 function hikeItem(x){const h=x.h;return '<div class="si"><div class="sd">🥾</div><div class="sm"><div class="st"><a href="'+esc(h.u)+'" target="_blank" rel="noopener">'+esc(h.t)+'</a></div><div class="ss">'+esc(h.k||"")+(h.km?" · "+h.km+" km":"")+(h.h?" · "+esc(h.h)+" h":"")+(h.d!=null?" · "+h.d+" km entfernt":"")+'</div><div>'+(x.f.p?'<span class="sb p">📅 geplant</span>':'<span class="sb w">⭐ gemerkt</span>')+'</div></div></div>'}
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
 // ---------- Darstellung ----------
 function render(){
  const pa=ld(KP,null),pn=pa&&pa.n||"",ev=collect(),go=ev.filter(e=>(e.me&&e.me.p)||(e.pa&&e.pa.p)),wish=ev.filter(e=>!go.includes(e)),hk=hikeList(),tr=ld(KT,{});
  const me=myName(),kf=ld("events-wangen-kino-w",[]);
  const sec=(t,items,more)=>items.length?'<h4 class="sh">'+t+' <small>('+items.length+')</small></h4>'+items.join("")+(more||""):"";
  root.innerHTML='<div class="pg">'
  +'<div class="card sw-hero"><h2 class="pgh">🌤️ Wetter in '+esc(WX.HOME.n)+'</h2><div id="sw-main"></div></div>'
  +'<div class="card"><h2 class="pgh">📅 Unsere Pläne</h2><p class="ss" style="margin:0 0 6px">Alles, was wir ausgewählt haben – '+(pn?'von mir'+(me?' ('+esc(me)+')':'')+' und von '+esc(pn):'von mir')+'.</p>'
  +(ev.length||hk.length||tr.ziel||kf.length?'':'<p class="ss">Noch nichts ausgewählt. Unter «Anlässe» mit ☆ Merken oder 📅 Ich gehe hin etwas hinzufügen – es erscheint hier automatisch.</p>')
  +sec("✅ Anlässe, zu denen wir gehen",go.slice(0,12).map(e=>evItem(e,pn)),go.length>12?'<p class="ss">… und '+(go.length-12)+' weitere</p>':"")
  +sec("⭐ Gemerkte Anlässe",wish.slice(0,8).map(e=>evItem(e,pn)),wish.length>8?'<p class="ss">… und '+(wish.length-8)+' weitere</p>':"")
  +sec("🥾 Wanderungen",hk.slice(0,6).map(hikeItem),hk.length>6?'<p class="ss">… und '+(hk.length-6)+' weitere</p>':"")
  +(kf.length?'<h4 class="sh">🎬 Gemerkte Filme <small>('+kf.length+')</small></h4><div class="sf">'+kf.map(m=>'<a class="sfc" href="#kino">'+(m.p?'<img alt="" src="https://image.tmdb.org/t/p/w185'+esc(m.p)+'">':'<span>🎬</span>')+'<b>'+esc(m.t)+'</b></a>').join('')+'</div>':'')
  +(tr.ziel?'<h4 class="sh">✈️ Ferien</h4><div class="si"><div class="sd">✈️</div><div class="sm"><div class="st">'+esc(tr.ziel)+'</div><div class="ss">'+(tr.st?esc(fr(tr.st,tr.en)):"Reisedaten noch offen")+'</div></div></div>':"")
  +'<div class="wlk"><a class="chip" href="#anlaesse" data-v="plan">📅 Mein Plan</a><a class="chip" href="#anlaesse" data-v="wish">⭐ Merkliste</a><a class="chip" href="#anlaesse" data-v="all">🔍 Alle Anlässe</a><a class="chip" href="#wandern">🥾 Wanderungen</a><a class="chip" href="#ferien">✈️ Ferien</a></div></div>'
  +'<div class="card"><h2 class="pgh">🗺️ Wetterkarten</h2><div class="seg" id="sw-mt">'+Object.keys(MAPS).map(k=>'<button class="chip'+(k===mapKind?" on":"")+'" data-m="'+k+'">'+MAPS[k][0]+'</button>').join("")+'</div><div id="sw-map" style="margin-top:10px"></div><div class="wlk"><a class="chip" target="_blank" rel="noopener" href="'+esc(WX.mbMap(WX.HOME.lat,WX.HOME.lon))+'">meteoblue Karten</a><a class="chip" target="_blank" rel="noopener" href="'+esc(WX.windyPage(WX.HOME.lat,WX.HOME.lon,8))+'">Windy gross</a></div></div>'
  +'<div class="card"><h2 class="pgh">📹 Webcams</h2><p class="ss" style="margin:0">Live-Bilder aus der Region'+(tr.ziel?' und vom Ferienort «'+esc(tr.ziel)+'»':'')+'.</p><div id="sw-wc"></div></div>'
  +(tr.ziel?'<div id="sw-fer"></div>':'')
  +'<div class="card"><h2 class="pgh">🤝 Mit '+esc(pn||"Daniela")+' teilen</h2><p class="ss" style="margin:0 0 8px">Jeder plant auf dem eigenen Gerät. Mit dem Link sieht die andere Person deine Merkliste, deinen Plan und die Wanderungen – und ihr seht hier beide alles.'+(pa?' Zuletzt von '+esc(pn)+' übernommen: '+new Date(pa.ts).toLocaleDateString("de-CH")+'.':'')+'</p>'
  +'<label>Mein Name</label><input id="sw-me" value="'+esc(me)+'" placeholder="z. B. Beat" style="max-width:240px"><div class="wlk"><button class="chip on" id="sw-share" type="button">🔗 Meinen Plan als Link senden</button>'+(pa?'<button class="chip" id="sw-del" type="button">✕ Plan von '+esc(pn)+' entfernen</button>':'')+'</div></div></div>';
  // Wetter
  WX.block(root.querySelector("#sw-main"),WX.HOME,{days:7,open:false});
  // Karte
  const drawMap=()=>{const m=MAPS[mapKind];const box=root.querySelector("#sw-map");box.innerHTML=WX.mapBox("sw-mapbox",WX.windy(m[3],m[4],m[2],m[1]),380);WX.bindFs(box);root.querySelectorAll("#sw-mt .chip").forEach(b=>b.classList.toggle("on",b.dataset.m===mapKind))};
  drawMap();root.querySelectorAll("#sw-mt .chip").forEach(b=>b.onclick=()=>{mapKind=b.dataset.m;drawMap()});
  // Webcams
  const wcEl=root.querySelector("#sw-wc");wcEl.innerHTML='<h4 class="sh">Region Wangen an der Aare</h4>'+WX.links(WX.webcams(WX.HOME.n+" Region",WX.HOME.lat,WX.HOME.lon));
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
 }
 const css=document.createElement("style");css.textContent=`
 .sw-hero{background:linear-gradient(135deg,var(--card),var(--bg))}
 .sh{margin:14px 0 4px;font-size:15px}.sh small{color:var(--mut);font-weight:500}
 .si{display:flex;gap:12px;padding:9px 0;border-bottom:1px solid var(--line);align-items:flex-start}.si:last-of-type{border-bottom:0}
 .sd{flex:0 0 46px;text-align:center;background:var(--bg);border-radius:12px;padding:5px 0;font-size:20px;line-height:1.1}.sd b{display:block;font-size:19px}.sd small{color:var(--mut);font-size:11px;text-transform:uppercase}
 .sm{min-width:0;flex:1}.st{font-weight:700}.st a{color:var(--aare2);text-decoration:none}.ss{font-size:13px;color:var(--mut)}
 .sb{display:inline-block;border-radius:999px;padding:1px 9px;font-size:12px;font-weight:600;margin:3px 4px 0 0;background:var(--bg);border:1px solid var(--line)}.sb.p{background:#2e9e6226;border-color:#2e9e6266}.sb.w{background:#f2a93b26;border-color:#f2a93b66}
 .sf{display:flex;gap:10px;overflow-x:auto;padding:4px 0}.sfc{flex:0 0 84px;text-decoration:none;color:var(--ink);font-size:12px;text-align:center}.sfc img{width:84px;height:126px;object-fit:cover;border-radius:10px;display:block;margin-bottom:4px}.sfc span{display:grid;place-items:center;width:84px;height:126px;border-radius:10px;background:var(--bg);font-size:30px}
 html[data-skin=nacht] .st a{color:#7cc7ff}`;
 document.head.appendChild(css);
 importHash().then(()=>{});
 window.addEventListener("seite",e=>{if(e.detail==="start")render()});
 if(!root.hidden)render();
})();
