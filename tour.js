// Tourenplaner & Aufzeichnung: Swisstopo-Karte, Punkte setzen, Distanz messen, Tour mit dem Handy aufzeichnen (GPS), speichern, GPX.
(function(){
 const PK="events-wangen-tour-plan",RK="events-wangen-tour-rec",SK="events-wangen-touren";
 const ld=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
 const sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
 const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 const rad=x=>x*Math.PI/180,hav=(a,b)=>{const h=Math.sin(rad(b[0]-a[0])/2)**2+Math.cos(rad(a[0]))*Math.cos(rad(b[0]))*Math.sin(rad(b[1]-a[1])/2)**2;return 2*6371000*Math.asin(Math.sqrt(h))};
 const len=l=>{let d=0;for(let i=1;i<l.length;i++)d+=hav(l[i-1],l[i]);return d};
 const fkm=m=>(m/1000).toFixed(m<10000?2:1)+" km";
 const fdur=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?h+":"+String(m).padStart(2,"0")+" h":m+" min"};
 let P=Object.assign({pts:[],extra:[],snap:true},ld(PK,{}));            // Plan
 let R=Object.assign({on:false,pause:false,trk:[],t0:0,acc:0},ld(RK,{})); // Aufzeichnung läuft auch bei geschlossenem Fenster weiter
 const segC={};let route=[],routeKm=0,up=0,down=0,elevTok=0;
 let map,layerPlan,layerRec,layerSaved,mk=[],me=null,ov=null,tab="plan",watch=null,wl=null,tick=null,baseL={},wwL=null;
 const savP=()=>sv(PK,P),savR=()=>sv(RK,R);

 // ---------- Aufzeichnung (GPS) ----------
 function recDist(){return len(R.trk.map(p=>[p[0],p[1]]))}
 function recTime(){return R.acc+(R.on&&!R.pause&&R.t0?(Date.now()-R.t0)/1000:0)}
 function recUp(){let u=0,l=null;R.trk.forEach(p=>{if(p[3]!=null){if(l!=null&&p[3]>l+2){u+=p[3]-l;l=p[3]}else if(l==null||p[3]<l-2)l=p[3]}});return Math.round(u)}
 function startWatch(){
  if(watch!=null||!navigator.geolocation)return;
  watch=navigator.geolocation.watchPosition(pos=>{
   const c=pos.coords;if(c.accuracy>60)return;
   me={lat:c.latitude,lon:c.longitude,acc:c.accuracy};
   if(R.on&&!R.pause){const l=R.trk[R.trk.length-1];if(!l||hav([l[0],l[1]],[c.latitude,c.longitude])>=6){R.trk.push([+c.latitude.toFixed(6),+c.longitude.toFixed(6),Date.now(),c.altitude!=null?Math.round(c.altitude):null]);savR()}}
   draw()},err=>{note("GPS: "+(err.code===1?"Standort nicht erlaubt (in den Einstellungen freigeben).":"kein Signal."))},{enableHighAccuracy:true,maximumAge:3000,timeout:20000});
  if(navigator.wakeLock&&R.on)navigator.wakeLock.request("screen").then(x=>wl=x).catch(()=>{})}
 function stopWatch(){if(watch!=null){navigator.geolocation.clearWatch(watch);watch=null}if(wl){try{wl.release()}catch(e){}wl=null}}
 function recStart(){if(!navigator.geolocation){note("Dieses Gerät hat kein GPS.");return}R={on:true,pause:false,trk:[],t0:Date.now(),acc:0};savR();startWatch();draw()}
 function recPause(){if(!R.on)return;if(R.pause){R.pause=false;R.t0=Date.now()}else{R.acc=recTime();R.pause=true;R.t0=0}savR();draw()}
 function recStop(){if(!R.on)return;R.acc=recTime();R.on=false;R.t0=0;savR();stopWatch();
  if(R.trk.length<2){note("Zu wenig Punkte – nichts gespeichert.");R.trk=[];savR();draw();return}
  const n=prompt("Name der Tour:","Tour vom "+new Date().toLocaleDateString("de-CH"));
  if(n===null){draw();return}
  const S=ld(SK,[]);S.unshift({id:Date.now(),t:n||"Tour",k:"rec",d:Date.now(),m:Math.round(recDist()),s:Math.round(R.acc),u:recUp(),pts:R.trk.map(p=>[p[0],p[1],p[3]])});sv(SK,S);
  R={on:false,pause:false,trk:[],t0:0,acc:0};savR();tab="saved";draw()}
 // ---------- Planen ----------
 const rkey=(a,b)=>a.map(x=>x.toFixed(5))+">"+b.map(x=>x.toFixed(5));
 async function seg(a,b){
  const k=rkey(a,b);if(segC[k])return segC[k];
  if(P.snap){try{const r=await fetch("https://routing.openstreetmap.de/routed-foot/route/v1/driving/"+a[1]+","+a[0]+";"+b[1]+","+b[0]+"?overview=full&geometries=geojson");const j=await r.json();
   if(j.code==="Ok"){return segC[k]=j.routes[0].geometry.coordinates.map(c=>[c[1],c[0]])}}catch(e){}}
  return[a,b]}
 async function calc(){
  const my=++elevTok;const pts=P.pts;let out=[];
  for(let i=1;i<pts.length;i++){const s=await seg(pts[i-1],pts[i]);if(my!==elevTok)return;out=out.concat(out.length?s.slice(1):s)}
  route=out;routeKm=len(route);up=down=0;draw();
  if(route.length>1){try{const step=Math.max(1,Math.ceil(route.length/95)),s=route.filter((_,i)=>i%step===0||i===route.length-1).slice(0,100);
   const r=await fetch("https://api.open-meteo.com/v1/elevation?latitude="+s.map(p=>p[0].toFixed(4)).join(",")+"&longitude="+s.map(p=>p[1].toFixed(4)).join(","));const j=await r.json();if(my!==elevTok)return;
   let u=0,d=0;for(let i=1;i<j.elevation.length;i++){const x=j.elevation[i]-j.elevation[i-1];if(x>0)u+=x;else d-=x}up=Math.round(u);down=Math.round(d);draw()}catch(e){}}}
 function addPt(ll,label){P.pts.push([+ll[0].toFixed(6),+ll[1].toFixed(6)]);savP();calc();draw()}
 function totKm(){return routeKm+P.extra.reduce((s,e)=>s+(e.km||0)*1000,0)}
 function totUp(){return up+P.extra.reduce((s,e)=>s+(e.a||0),0)}
 const gehzeit=(m,u)=>m/1000/4.2*3600+u/400*3600*0.6; // grob: 4,2 km/h plus Aufstieg
 function gpx(name,pts){const t='<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Unser Kompass" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>'+esc(name)+'</name><trkseg>'+pts.map(p=>'<trkpt lat="'+p[0]+'" lon="'+p[1]+'">'+(p[2]!=null&&p[2]<9000?'<ele>'+p[2]+'</ele>':'')+'</trkpt>').join("")+'</trkseg></trk></gpx>';
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/gpx+xml"}));a.download=name.replace(/[^\w\-äöüÄÖÜ ]+/g,"_")+".gpx";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
 // ---------- Karte ----------
 function loadLeaflet(){return new Promise((ok,no)=>{if(window.L)return ok();const c=document.createElement("link");c.rel="stylesheet";c.href="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css";document.head.appendChild(c);const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js";s.onload=ok;s.onerror=()=>no(new Error("leaflet"));document.head.appendChild(s)})}
 const WM=(l,e)=>"https://wmts.geo.admin.ch/1.0.0/"+l+"/default/current/3857/{z}/{x}/{y}."+e;
 function initMap(el){
  const L=window.L,st=ld("events-wangen-tour-view",null);
  map=L.map(el,{zoomControl:true}).setView(st?st.c:[47.2317,7.6522],st?st.z:13);
  const att='© swisstopo';
  baseL={"🗺️ Landeskarte":L.tileLayer(WM("ch.swisstopo.pixelkarte-farbe","jpeg"),{attribution:att,maxZoom:18}),"🛰️ Luftbild":L.tileLayer(WM("ch.swisstopo.swissimage","jpeg"),{attribution:att,maxZoom:19}),"🌍 OpenStreetMap":L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:"© OpenStreetMap",maxZoom:19})};
  wwL=L.tileLayer(WM("ch.swisstopo.swisstlm3d-wanderwege","png"),{attribution:att,maxZoom:18,minZoom:11,opacity:.95});
  const bs=localStorage.getItem("events-wangen-tour-base")||"🗺️ Landeskarte";(baseL[bs]||baseL["🗺️ Landeskarte"]).addTo(map);
  if(localStorage.getItem("events-wangen-tour-ww")!=="0")wwL.addTo(map);
  map.on("click",e=>{if(tab==="plan")addPt([e.latlng.lat,e.latlng.lng])});
  map.on("moveend",()=>sv("events-wangen-tour-view",{c:[map.getCenter().lat,map.getCenter().lng],z:map.getZoom()}));
  layerPlan=L.layerGroup().addTo(map);layerRec=L.layerGroup().addTo(map);layerSaved=L.layerGroup().addTo(map);
  setTimeout(()=>map.invalidateSize(),200)}
 function setBase(n){Object.values(baseL).forEach(l=>map.removeLayer(l));baseL[n].addTo(map);baseL[n].bringToBack();localStorage.setItem("events-wangen-tour-base",n)}
 function drawMap(){
  if(!map)return;const L=window.L;layerPlan.clearLayers();layerRec.clearLayers();
  if(route.length>1)L.polyline(route,{color:"#e8743b",weight:5,opacity:.9}).addTo(layerPlan);
  else if(P.pts.length>1)L.polyline(P.pts,{color:"#e8743b",weight:4,dashArray:"6 8"}).addTo(layerPlan);
  P.pts.forEach((p,i)=>{const last=i===P.pts.length-1&&i>0,ic=L.divIcon({className:"",html:'<div class="tpin'+(i===0?" s":last?" e":"")+'">'+(i===0?"S":last?"Z":i)+'</div>',iconSize:[26,26],iconAnchor:[13,13]});
   const m=L.marker(p,{icon:ic,draggable:true}).addTo(layerPlan);m.on("dragend",e=>{const q=e.target.getLatLng();P.pts[i]=[+q.lat.toFixed(6),+q.lng.toFixed(6)];savP();calc()});m.on("click",e=>{L.DomEvent.stopPropagation(e)})});
  if(R.trk.length>1)L.polyline(R.trk.map(p=>[p[0],p[1]]),{color:"#d6391f",weight:5}).addTo(layerRec);
  if(me)L.circleMarker([me.lat,me.lon],{radius:8,color:"#fff",weight:3,fillColor:"#1a73e8",fillOpacity:1}).addTo(layerRec)}
 function showSaved(t){const L=window.L;layerSaved.clearLayers();const l=L.polyline(t.pts.map(p=>[p[0],p[1]]),{color:"#7a2e8e",weight:5}).addTo(layerSaved);map.fitBounds(l.getBounds(),{padding:[30,30]})}
 // ---------- Fenster ----------
 function note(t){const n=ov&&ov.querySelector("#tp-note");if(n){n.textContent=t;n.hidden=!t}}
 function draw(){
  if(!ov)return;drawMap();
  const recOn=R.on,km=totKm(),u=totUp();
  const st=ov.querySelector("#tp-stat");
  st.innerHTML=tab==="rec"||recOn&&tab!=="plan"?
   '<div><b>'+fkm(recDist())+'</b><small>Distanz</small></div><div><b>'+fdur(recTime())+'</b><small>Zeit</small></div><div><b>'+recUp()+' m</b><small>Aufstieg</small></div><div><b>'+R.trk.length+'</b><small>Punkte</small></div>':
   '<div><b>'+fkm(km)+'</b><small>Distanz</small></div><div><b>'+(route.length>1?u+" m":"–")+'</b><small>Aufstieg</small></div><div><b>'+(route.length>1?down+" m":"–")+'</b><small>Abstieg</small></div><div><b>'+(km?fdur(gehzeit(km,u)):"–")+'</b><small>Gehzeit ca.</small></div>';
  ov.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("on",b.dataset.tab===tab));
  const pn=ov.querySelector("#tp-panel");let h="";
  if(tab==="plan"){
   h+='<div class="seg"><input id="tp-q" type="search" placeholder="Ort suchen und als Punkt setzen …" style="flex:1;min-width:150px"><button type="button" class="chip" id="tp-go">🔎 Suchen</button><button type="button" class="chip" id="tp-me">📍 Mein Standort</button></div><div id="tp-res" class="seg"></div>'+
    '<div class="seg" style="margin-top:6px"><button type="button" class="chip'+(P.snap?" on":"")+'" id="tp-snap">🥾 Den Wegen folgen</button><button type="button" class="chip" id="tp-undo">↩ Letzten Punkt weg</button><button type="button" class="chip" id="tp-back">⇄ Zurück zum Start</button><button type="button" class="chip" id="tp-clr">🗑 Leeren</button></div>'+
    '<div class="ss" style="margin:6px 0">'+(P.pts.length?P.pts.length+' Punkte · '+(P.snap?'Distanz entlang der Wege (Fussgänger-Routing), bei Lücken Luftlinie.':'Luftlinie zwischen den Punkten.'):'Auf die Karte tippen: erster Punkt = Start (S), weitere = Haltepunkte, der letzte = Ziel (Z). Punkte lassen sich verschieben.')+'</div>'+
    (P.extra.length?'<div class="seg">'+P.extra.map((e,i)=>'<span class="chip on">🥾 '+esc(e.t)+' +'+e.km+' km <a href="#" data-xd="'+i+'" style="color:inherit;margin-left:6px">✕</a></span>').join("")+'</div>':'')+
    '<div class="seg" style="margin-top:6px"><button type="button" class="chip" id="tp-save">💾 Tour speichern</button><button type="button" class="chip" id="tp-gpx">⬇ GPX</button></div>'}
  else if(tab==="rec"){
   h+='<div class="seg">'+(!R.on?'<button type="button" class="chip on" id="tr-go">⏺ Aufzeichnung starten</button>':'<button type="button" class="chip" id="tr-pause">'+(R.pause?"▶ Weiter":"⏸ Pause")+'</button><button type="button" class="chip on" id="tr-stop">⏹ Beenden & speichern</button>')+'<button type="button" class="chip" id="tp-me">📍 Mein Standort</button></div>'+
    '<div class="ss" style="margin:6px 0">'+(R.on?(R.pause?"⏸ Pausiert.":"🔴 Aufzeichnung läuft – Distanz und Zeit zählen mit.")+" Bildschirm eingeschaltet lassen: Safari auf dem iPhone beendet das GPS, sobald der Bildschirm gesperrt wird.":"Tippe auf Start, wenn ihr losgeht. Das Handy misst die Strecke per GPS (Genauigkeit meist 5–10 m).")+'</div>'}
  else{
   const S=ld(SK,[]);h+=S.length?S.map(t=>'<div class="tsv"><div><b>'+esc(t.t)+'</b> <span class="ss">'+(t.k==="rec"?"🔴 aufgezeichnet":"🧭 geplant")+' · '+new Date(t.d).toLocaleDateString("de-CH")+'</span><div class="ss">'+fkm(t.m)+(t.s?' · '+fdur(t.s):'')+(t.u?' · ⬆ '+t.u+' m':'')+'</div></div><div class="seg"><button type="button" class="chip" data-sh="'+t.id+'">🗺 Zeigen</button><button type="button" class="chip" data-gx="'+t.id+'">⬇ GPX</button><button type="button" class="chip" data-ld="'+t.id+'">✏️ Bearbeiten</button><button type="button" class="chip" data-dl="'+t.id+'">🗑</button></div></div>').join(""):'<div class="ss">Noch nichts gespeichert. Geplante und aufgezeichnete Touren erscheinen hier.</div>'}
  pn.innerHTML=h;bindPanel()}
 function bindPanel(){
  const $=s=>ov.querySelector(s),on=(s,f)=>{const e=$(s);if(e)e.onclick=f};
  on("#tp-snap",()=>{P.snap=!P.snap;savP();calc();draw()});
  on("#tp-undo",()=>{P.pts.pop();savP();route=[];routeKm=0;calc();draw()});
  on("#tp-back",()=>{if(P.pts.length>1)addPt(P.pts[0])});
  on("#tp-clr",()=>{if(!P.pts.length&&!P.extra.length||confirm("Geplante Tour leeren?")){P={pts:[],extra:[],snap:P.snap};savP();route=[];routeKm=0;up=down=0;draw()}});
  ov.querySelectorAll("[data-xd]").forEach(a=>a.onclick=e=>{e.preventDefault();P.extra.splice(+a.dataset.xd,1);savP();draw()});
  on("#tp-me",()=>{if(!navigator.geolocation){note("Kein GPS.");return}note("Standort wird gesucht …");navigator.geolocation.getCurrentPosition(p=>{note("");me={lat:p.coords.latitude,lon:p.coords.longitude};map.setView([me.lat,me.lon],15);if(tab==="plan")addPt([me.lat,me.lon]);else draw()},()=>note("Standort nicht verfügbar (Freigabe prüfen)."),{enableHighAccuracy:true,timeout:15000})});
  on("#tp-save",()=>{if(P.pts.length<2){note("Mindestens zwei Punkte setzen.");return}const n=prompt("Name der Tour:","Meine Tour");if(n===null)return;const S=ld(SK,[]);S.unshift({id:Date.now(),t:n||"Tour",k:"plan",d:Date.now(),m:Math.round(totKm()),u:totUp(),pts:route.length>1?route.map(p=>[+p[0].toFixed(5),+p[1].toFixed(5)]):P.pts,plan:JSON.parse(JSON.stringify(P))});sv(SK,S);note("Gespeichert unter «Gespeichert».")});
  on("#tp-gpx",()=>{if(P.pts.length<2){note("Mindestens zwei Punkte setzen.");return}gpx("Tour",route.length>1?route:P.pts)});
  on("#tr-go",recStart);on("#tr-pause",recPause);on("#tr-stop",recStop);
  const go=async()=>{const q=$("#tp-q").value.trim();if(!q)return;const r=$("#tp-res");r.innerHTML='<span class="ss">Suche …</span>';
   try{const j=await(await fetch("https://geocoding-api.open-meteo.com/v1/search?name="+encodeURIComponent(q)+"&count=6&language=de&format=json")).json();
    r.innerHTML=(j.results||[]).map((x,i)=>'<button type="button" class="chip" data-r="'+i+'">'+esc(x.name)+(x.admin1?', '+esc(x.admin1):'')+' ('+esc(x.country_code||"")+')</button>').join("")||'<span class="ss">Nichts gefunden.</span>';
    r.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{const x=j.results[+b.dataset.r];map.setView([x.latitude,x.longitude],14);addPt([x.latitude,x.longitude]);r.innerHTML=""})}catch(e){r.innerHTML='<span class="ss">Suche gerade nicht möglich.</span>'}};
  on("#tp-go",go);const q=$("#tp-q");if(q)q.onkeydown=e=>{if(e.key==="Enter")go()};
  ov.querySelectorAll("[data-sh]").forEach(b=>b.onclick=()=>{const t=ld(SK,[]).find(x=>x.id==+b.dataset.sh);if(t)showSaved(t)});
  ov.querySelectorAll("[data-gx]").forEach(b=>b.onclick=()=>{const t=ld(SK,[]).find(x=>x.id==+b.dataset.gx);if(t)gpx(t.t,t.pts)});
  ov.querySelectorAll("[data-ld]").forEach(b=>b.onclick=()=>{const t=ld(SK,[]).find(x=>x.id==+b.dataset.ld);if(t&&t.plan){P=t.plan;savP();layerSaved.clearLayers();route=[];routeKm=0;tab="plan";calc();draw()}else note("Aufgezeichnete Touren lassen sich nur ansehen und als GPX sichern.")});
  ov.querySelectorAll("[data-dl]").forEach(b=>b.onclick=()=>{if(confirm("Tour löschen?")){sv(SK,ld(SK,[]).filter(x=>x.id!=+b.dataset.dl));layerSaved.clearLayers();draw()}})}
 const CSS=".tpo{position:fixed;inset:0;z-index:9500;background:var(--bg,#f4f8f8);display:flex;flex-direction:column}.tph{display:flex;align-items:center;gap:8px;padding:8px 10px;background:var(--aare,#0e7c86);color:#fff}.tph b{flex:1;font-size:16px}.tph button{background:#fff3;color:#fff;border:0;border-radius:10px;padding:6px 12px;font-size:14px}.tpstat{display:flex;justify-content:space-around;padding:6px 4px;background:var(--card,#fff);border-bottom:1px solid var(--line,#d6e4e2)}.tpstat div{text-align:center}.tpstat b{display:block;font-size:17px}.tpstat small{font-size:11px;opacity:.65}.tpmap{flex:1;min-height:200px;position:relative}.tpm{height:100%}.tpp{background:var(--card,#fff);padding:8px 10px;max-height:42vh;overflow:auto;border-top:1px solid var(--line,#d6e4e2)}.tpt{display:flex;gap:6px;padding:6px 10px;background:var(--card,#fff)}.tpt button{flex:1}.tpin{width:26px;height:26px;border-radius:50%;background:#e8743b;color:#fff;font-weight:700;font-size:12px;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 1px 4px #0006}.tpin.s{background:#2e9b4a}.tpin.e{background:#d6391f}.tsv{display:flex;flex-direction:column;gap:4px;padding:8px 0;border-bottom:1px solid var(--line,#d6e4e2)}#tp-note{position:absolute;left:8px;right:8px;bottom:8px;z-index:800;background:#222d;color:#fff;padding:8px 10px;border-radius:10px;font-size:13px}.tplay{position:absolute;top:8px;left:50px;z-index:800;display:flex;gap:4px;flex-wrap:wrap}.tplay button{background:#fffe;border:1px solid #0003;border-radius:10px;padding:4px 8px;font-size:12px}.tplay button.on{background:var(--aare,#0e7c86);color:#fff}";
 async function open(){
  if(ov){ov.hidden=false;return}
  if(!document.getElementById("tp-css")){const s=document.createElement("style");s.id="tp-css";s.textContent=CSS;document.head.appendChild(s)}
  ov=document.createElement("div");ov.className="tpo";
  ov.innerHTML='<div class="tph"><b>🧭 Tour planen & aufzeichnen</b><button type="button" id="tp-x">✕ Schliessen</button></div><div class="tpstat" id="tp-stat"></div><div class="tpmap"><div class="tpm" id="tp-map"></div><div class="tplay" id="tp-lay"></div><div id="tp-note" hidden></div></div><div class="tpt"><button type="button" class="chip" data-tab="plan">📐 Planen</button><button type="button" class="chip" data-tab="rec">⏺ Aufzeichnen</button><button type="button" class="chip" data-tab="saved">💾 Gespeichert</button></div><div class="tpp" id="tp-panel"></div>';
  document.body.appendChild(ov);
  ov.querySelector("#tp-x").onclick=()=>{ov.hidden=true};
  ov.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;draw()});
  if(R.on)tab="rec";
  try{await loadLeaflet()}catch(e){note("Karte konnte nicht geladen werden (Internet?).");return}
  initMap(ov.querySelector("#tp-map"));
  const lay=ov.querySelector("#tp-lay"),bn=localStorage.getItem("events-wangen-tour-base")||"🗺️ Landeskarte";
  lay.innerHTML=Object.keys(baseL).map(n=>'<button type="button" data-b="'+n+'" class="'+(n===bn?"on":"")+'">'+n+'</button>').join("")+'<button type="button" id="tp-ww" class="'+(localStorage.getItem("events-wangen-tour-ww")!=="0"?"on":"")+'">🥾 Wanderwege</button>';
  lay.querySelectorAll("[data-b]").forEach(b=>b.onclick=()=>{setBase(b.dataset.b);lay.querySelectorAll("[data-b]").forEach(x=>x.classList.toggle("on",x===b))});
  lay.querySelector("#tp-ww").onclick=e=>{const on=!map.hasLayer(wwL);on?wwL.addTo(map):map.removeLayer(wwL);e.target.classList.toggle("on",on);localStorage.setItem("events-wangen-tour-ww",on?"1":"0")};
  if(P.pts.length>1){calc();const L=window.L;map.fitBounds(L.latLngBounds(P.pts),{padding:[40,40]})}
  if(R.on){startWatch();if(R.trk.length>1)map.fitBounds(window.L.latLngBounds(R.trk.map(p=>[p[0],p[1]])),{padding:[40,40]})}
  draw();clearInterval(tick);tick=setInterval(()=>{if(ov&&!ov.hidden&&R.on&&!R.pause)draw()},1000)}
 // Wanderung aus der Liste in die Tour einbauen: Startpunkt als Haltepunkt, Länge wird zur Distanz gezählt
 function addHike(h){
  if(h.la)P.pts.push([h.la,h.lo]);P.extra.push({t:h.t,km:+h.km||0,a:+h.a||0});savP();open().then(()=>{route=[];routeKm=0;tab="plan";calc();draw();if(map&&h.la)map.setView([h.la,h.lo],12)})}
 window.Tour={open,addHike};
 // Fortsetzen nach Neuladen: läuft eine Aufzeichnung noch, wieder GPS starten
 if(R.on&&!R.pause)startWatch();
})();
