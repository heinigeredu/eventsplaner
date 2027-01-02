// Wetter, Karten und Webcams (meteoblue-Widgets, Windy-Karten, Open-Meteo für die schnelle Übersicht)
(function(){
 const HOME={n:"Wangen an der Aare",lat:47.2317,lon:7.6522};
 const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 const WMO=(c)=>c===0?["☀️","klar"]:c<=2?["🌤️","heiter"]:c===3?["☁️","bedeckt"]:c<=48?["🌫️","Nebel"]:c<=57?["🌦️","Niesel"]:c<=67?["🌧️","Regen"]:c<=77?["🌨️","Schnee"]:c<=82?["🌦️","Schauer"]:c<=86?["🌨️","Schneeschauer"]:["⛈️","Gewitter"];
 const DAY=["So","Mo","Di","Mi","Do","Fr","Sa"];
 const coord=(lat,lon)=>Math.abs(lat).toFixed(3)+(lat<0?"S":"N")+Math.abs(lon).toFixed(3)+(lon<0?"W":"E");
 // meteoblue: Widget (einbettbar) und Seiten (nur als Link, meteoblue erlaubt dort kein Einbetten)
 const mbWidget=(type,lat,lon,days)=>"https://www.meteoblue.com/de/wetter/widget/"+type+"/"+coord(lat,lon)+"?geoloc=fixed&days="+days+"&tempunit=CELSIUS&windunit=KILOMETER_PER_HOUR&precipunit=MILLIMETER&coloured=coloured&layout=image";
 const mbPage=(p,lat,lon)=>"https://www.meteoblue.com/de/wetter/"+p+"/"+coord(lat,lon);
 const mbMap=(lat,lon)=>"https://www.meteoblue.com/de/wetter/maps/"+coord(lat,lon)+"#coords=6/"+lat.toFixed(2)+"/"+lon.toFixed(2)+"&map=windAnimation~rainbow~auto~10%20m%20above%20gnd~none";
 const windy=(lat,lon,zoom,overlay)=>"https://embed.windy.com/embed2.html?lat="+lat+"&lon="+lon+"&zoom="+zoom+"&level=surface&overlay="+overlay+"&menu=&message=true&marker=true&calendar=now&type=map&location=coordinates&detail=&detailLat="+lat+"&detailLon="+lon+"&metricWind=km%2Fh&metricTemp=%C2%B0C&radarRange=-1";
 const windyPage=(lat,lon,z)=>"https://www.windy.com/"+lat.toFixed(3)+"/"+lon.toFixed(3)+"?"+lat.toFixed(3)+","+lon.toFixed(3)+","+z;
 const webcams=(n,lat,lon)=>[
  ["📹 Webcams auf der Karte (Windy)","https://www.windy.com/-Webcams-webcams?"+lat.toFixed(3)+","+lon.toFixed(3)+",10"],
  ["🔎 Webcam "+n+" (Suche)","https://www.google.com/search?q="+encodeURIComponent("Webcam live "+n)],
  ["🏔️ SkylineWebcams","https://www.skylinewebcams.com/de/webcam.html"]];
 // Geocoding (Ferienort) mit Zwischenspeicher
 const GK="events-wangen-geo";let GC={};try{GC=JSON.parse(localStorage.getItem(GK)||"{}")}catch(e){}
 async function geo(name){
  name=String(name||"").trim();if(!name)return null;const k=name.toLowerCase();if(GC[k])return GC[k];
  const q=name.split(",")[0].trim();
  try{const r=await fetch("https://geocoding-api.open-meteo.com/v1/search?name="+encodeURIComponent(q)+"&count=5&language=de&format=json");const j=await r.json();
   const c=(name.split(",")[1]||"").trim().toLowerCase();let x=(j.results||[]).find(y=>c&&(y.country||"").toLowerCase().startsWith(c.slice(0,4)))||(j.results||[])[0];
   if(x){GC[k]={n:x.name+(x.country?", "+x.country:""),lat:x.latitude,lon:x.longitude};try{localStorage.setItem(GK,JSON.stringify(GC))}catch(e){}return GC[k]}}catch(e){}
  return null}
 // Open-Meteo (schnelle Tagesübersicht bis 16 Tage)
 const FC={};
 async function forecast(lat,lon,days){
  const k=lat.toFixed(2)+","+lon.toFixed(2)+","+days,t=Date.now();if(FC[k]&&t-FC[k].t<600000)return FC[k].d;
  const u="https://api.open-meteo.com/v1/forecast?latitude="+lat+"&longitude="+lon+"&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,precipitation&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,sunrise,sunset&forecast_days="+days+"&timezone=auto";
  const r=await fetch(u);if(!r.ok)throw new Error("wetter");const d=await r.json();FC[k]={t,d};return d}
 const fd=s=>{const d=new Date(s+"T12:00");return DAY[d.getDay()]+" "+d.getDate()+"."};
 function strip(d,from,to,mark){const D=d.daily;let h='<div class="wxs" data-band="1">';
  for(let i=0;i<D.time.length;i++){if(from&&D.time[i]<from)continue;if(to&&D.time[i]>to)continue;const w=WMO(D.weather_code[i]);
   const pp=D.precipitation_probability_max&&D.precipitation_probability_max[i]!=null?D.precipitation_probability_max[i]+"%":"";const mm=D.precipitation_sum?Math.round(D.precipitation_sum[i]*10)/10:0;
   h+='<div class="wxd'+(i===0?' td':'')+(mark&&mark.st&&D.time[i]>=mark.st&&D.time[i]<=mark.en?' mk':'')+'" title="'+esc(w[1])+'"><small class="wdn">'+(i===0?"Heute":DAY[new Date(D.time[i]+"T12:00").getDay()])+'</small><small>'+D.time[i].slice(8)+"."+D.time[i].slice(5,7)+".</small><span class=\"wi\">"+w[0]+'</span><b>'+Math.round(D.temperature_2m_max[i])+'°</b><small>'+Math.round(D.temperature_2m_min[i])+'°</small><i>💧'+(pp||mm+"mm")+'</i>'+(D.wind_speed_10m_max?'<i class="wwd">💨'+Math.round(D.wind_speed_10m_max[i])+'</i>':'')+'</div>'}
  return h+'</div>'}
 function bindBand(root){root.querySelectorAll("[data-band]").forEach(el=>{if(el._b)return;el._b=1;let x=0,sl=0,on=false,moved=false;
  el.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse")return;on=true;moved=false;x=e.clientX;sl=el.scrollLeft;el.classList.add("drag")});
  window.addEventListener("pointermove",e=>{if(!on)return;const dx=e.clientX-x;if(Math.abs(dx)>3)moved=true;el.scrollLeft=sl-dx});
  window.addEventListener("pointerup",()=>{on=false;el.classList.remove("drag")});
  el.addEventListener("click",e=>{if(moved){e.preventDefault();e.stopPropagation();moved=false}},true)})}
 function nowHtml(d){const c=d.current,D=d.daily,w=WMO(c.weather_code);
  return '<div class="wxn"><span class="wbig">'+w[0]+'</span><div><div class="wt">'+Math.round(c.temperature_2m)+'°<small> gefühlt '+Math.round(c.apparent_temperature)+'°</small></div><div>'+esc(w[1])+' · Wind '+Math.round(c.wind_speed_10m)+' km/h</div><div class="wsub">Heute '+Math.round(D.temperature_2m_min[0])+'° – '+Math.round(D.temperature_2m_max[0])+'° · Regen '+(D.precipitation_probability_max[0]!=null?D.precipitation_probability_max[0]+'%':Math.round(D.precipitation_sum[0])+' mm')+' · ☀️ '+D.sunrise[0].slice(11)+' – '+D.sunset[0].slice(11)+'</div></div></div>'}
 // Karte mit Vollbild
 function mapBox(id,url,h){return '<div class="wmap" id="'+id+'"><iframe loading="lazy" title="Wetterkarte" src="'+esc(url)+'" style="height:'+h+'px" allowfullscreen></iframe><button type="button" class="chip wfs" data-fs="'+id+'" title="Vollbild" aria-label="Vollbild">⛶</button></div>'}
 function bindFs(root){root.querySelectorAll("[data-fs]").forEach(b=>b.onclick=()=>{const el=document.getElementById(b.dataset.fs);if(!el)return;
  if(el.classList.contains("wfake")){fakeOff(el);return}
  if(document.fullscreenElement||document.webkitFullscreenElement){(document.exitFullscreen||document.webkitExitFullscreen).call(document);return}
  const rq=el.requestFullscreen||el.webkitRequestFullscreen;
  if(rq){try{const p=rq.call(el);if(p&&p.catch)p.catch(()=>fakeOn(el,b))}catch(e){fakeOn(el,b)}}else fakeOn(el,b)})}
 // Vollbild ohne Fullscreen-API (iPhone): Element über die ganze Seite legen
 function fakeOn(el,b){const ph=document.createComment("wfs");el._ph=ph;el.parentNode.insertBefore(ph,el);document.body.appendChild(el);el.classList.add("wfake");document.documentElement.classList.add("wfake-on");
  if(!el.querySelector(".wfx")){const x=document.createElement("button");x.type="button";x.className="chip wfx";x.textContent="✕ Schliessen";x.onclick=e=>{e.stopPropagation();fakeOff(el)};el.appendChild(x)}}
 function fakeOff(el){el.classList.remove("wfake");document.documentElement.classList.remove("wfake-on");const x=el.querySelector(".wfx");if(x)x.remove();if(el._ph&&el._ph.parentNode){el._ph.parentNode.insertBefore(el,el._ph);el._ph.remove()}}
 function links(a){return '<div class="wlk">'+a.map(x=>'<a class="chip" target="_blank" rel="noopener" href="'+esc(x[1])+'">'+x[0]+'</a>').join("")+'</div>'}
 // Gesamter Wetterblock für einen Ort (Start: Wangen, Ferien: Ferienort)
 async function block(el,pl,opt){
  opt=opt||{};const days=opt.days||7,id="wx"+Math.random().toString(36).slice(2,7);
  el.innerHTML='<div class="wxl">Wetter wird geladen …</div>';
  let d;try{d=await forecast(pl.lat,pl.lon,Math.max(days,7))}catch(e){el.innerHTML='<div class="wxl">Wetter gerade nicht erreichbar.</div>'+links([["meteoblue","https://www.meteoblue.com/de/wetter/woche/"+coord(pl.lat,pl.lon)]]);return}
  el.innerHTML=(opt.now===false?'':nowHtml(d))+strip(d,opt.from,opt.to,opt.mark)+'<div class="wsub wband-h">↔ Zum nächsten Tag nach links wischen oder ziehen</div>';bindBand(el);if(opt.pollen){const pe=document.createElement('div');el.appendChild(pe);pollen(pe,pl.lat,pl.lon)}}
 // Block «Ferien»: 14 Tage, wenn möglich passend zu den Reisedaten
 async function ferien(el,S){
  if(!el)return;const ziel=(S&&S.ziel||"").trim();if(ziel.length<3){el.innerHTML="";return}
  el.innerHTML='<div class="card"><b>🌦️ Wetter am Ferienort</b><div class="wxl">Suche «'+esc(ziel)+'» …</div></div>';
  const g=await geo(ziel);if(!g){el.innerHTML='<div class="card"><b>🌦️ Wetter am Ferienort</b><div class="wxl">Ort «'+esc(ziel)+'» nicht gefunden – bitte genauer eingeben.</div></div>';return}
  const sel=(function(){try{return JSON.parse(localStorage.getItem("events-wangen-trip-sel")||"{}")}catch(e){return{}}})();
  el.innerHTML='<div class="card"><b>🌦️ Wetter in '+esc(g.n)+' – nächste 14 Tage</b>'+(sel.st?'<div class="wsub" style="margin-top:4px">Deine Reise: '+esc(fd(sel.st))+' – '+esc(fd(sel.en))+' (farbig markiert, soweit in den nächsten 16 Tagen)</div>':'')+'<div id="wxfb"></div>'
   +'<h4 style="margin:14px 0 6px">🗺️ Karte</h4>'+mapBox("wxfm",windy(g.lat,g.lon,7,"rain"),300)
   +'<h4 style="margin:14px 0 6px">📹 Webcams</h4>'+links(webcams(g.n,g.lat,g.lon))+'</div>';
  block(el.querySelector("#wxfb"),g,{days:14,now:true,open:false,mark:sel});bindFs(el)}
 const css=document.createElement("style");css.textContent=`
 .wxs{display:flex;gap:8px;overflow-x:auto;padding:8px 2px 10px;scroll-snap-type:x proximity;cursor:grab;-webkit-overflow-scrolling:touch;scrollbar-width:thin}.wxs.drag{cursor:grabbing;scroll-snap-type:none;user-select:none}.wband-h{margin:0 0 4px}
 .wxd.td{background:linear-gradient(160deg,var(--aare,#0e7c86),#2f80c7);color:#fff;border-color:transparent}.wxd.td small,.wxd.td i{color:#ffffffcc}.wxd .wdn{font-weight:700;color:var(--ink)}.wxd .wwd{color:var(--mut)}
 .wxd{flex:0 0 76px;text-align:center;background:var(--bg);border:1px solid var(--line);border-radius:14px;padding:8px 6px;display:flex;flex-direction:column;gap:2px;align-items:center;scroll-snap-align:start}
 .wxd.mk{background:#ffb30033;border-color:#f2a93b}.wxd .wi{font-size:26px;line-height:1.1}.wxd b{font-size:16px}.wxd small{color:var(--mut);font-size:12px}.wxd i{font-style:normal;font-size:11px;color:var(--lake)}
 .wxn{display:flex;gap:14px;align-items:center;margin:8px 0}.wxn .wbig{font-size:54px;line-height:1}.wxn .wt{font-size:34px;font-weight:800;line-height:1.05}.wxn .wt small{font-size:13px;font-weight:500;color:var(--mut)}
 .wsub{font-size:13px;color:var(--mut)}.wxl{color:var(--mut);padding:10px 0}
 .wmb{width:100%;height:430px;border:0;border-radius:12px;margin-top:8px;background:var(--bg)}
 .wdet{margin-top:8px}.wdet summary{cursor:pointer;font-weight:600;color:var(--aare2)}
 .wmap{position:relative;border-radius:14px;overflow:hidden;background:#0002}.wmap iframe{width:100%;border:0;display:block}
 .wmap .wfs{position:absolute;right:8px;bottom:8px;background:#fffe;color:#123;box-shadow:0 2px 8px #0004}
 .wmap.wfake{position:fixed!important;inset:0;z-index:99999;border-radius:0;background:#000;width:100vw;height:100dvh}.wmap.wfake iframe,.wmap.wfake img{width:100%!important;height:100%!important;object-fit:contain;border-radius:0}.wmap.wfake .wfs{display:none}.wmap .wfx{position:absolute;top:max(14px,env(safe-area-inset-top));right:14px;z-index:5;background:#fffe;color:#123;font-weight:700;padding:10px 16px;box-shadow:0 2px 10px #0006}html.wfake-on{overflow:hidden}
 .wmap:fullscreen iframe{height:100vh!important}.wmap:-webkit-full-screen img,.wmap:fullscreen img{height:100%!important;object-fit:contain}.wmap:fullscreen .wfs{bottom:20px}
 .wlk{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.wlk a.chip{text-decoration:none;font-size:14px;padding:6px 12px}
 html[data-skin=nacht] .wxd{background:#0f1a1d}`;
 document.head.appendChild(css);
 // --- Wetter für Wanderungen: Kurzinfo auf der Karte (gesammelt abgefragt) und Detailblock mit Tagesverlauf ---
 const HC={};
 function cardWx(root){
  const els=[...root.querySelectorAll(".hkw[data-la]")];if(!els.length)return;
  const key=e=>(+e.dataset.la).toFixed(1)+","+(+e.dataset.lo).toFixed(1);
  const show=(e,c)=>{if(!c||!document.body.contains(e)){return}const w=WMO(c.code);e.innerHTML='<span class="hkwi" title="'+esc(w[1])+'">'+w[0]+'</span> <b>'+Math.round(c.max)+'°</b> <small>'+Math.round(c.min)+'°</small>'+(c.p!=null?' <span class="hkwp">💧'+c.p+'%</span>':'')+' <span class="hkwl">heute am Start</span>'};
  let q=new Set(),tm=null;
  const flush=async()=>{const ks=[...q];q=new Set();if(!ks.length)return;
   const need=ks.filter(k=>!HC[k]);
   for(let i=0;i<need.length;i+=40){const part=need.slice(i,i+40);
    try{const u="https://api.open-meteo.com/v1/forecast?latitude="+part.map(k=>k.split(",")[0]).join(",")+"&longitude="+part.map(k=>k.split(",")[1]).join(",")+"&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=1&timezone=auto";
     const r=await fetch(u);if(!r.ok)continue;let d=await r.json();if(!Array.isArray(d))d=[d];
     part.forEach((k,j)=>{const x=d[j]&&d[j].daily;if(x)HC[k]={code:x.weather_code[0],max:x.temperature_2m_max[0],min:x.temperature_2m_min[0],p:x.precipitation_probability_max?x.precipitation_probability_max[0]:null}})}catch(e){}}
   els.forEach(e=>{if(e._w)return;const c=HC[key(e)];if(c){e._w=1;show(e,c)}})};
  const add=e=>{q.add(key(e));clearTimeout(tm);tm=setTimeout(flush,250)};
  if("IntersectionObserver" in window){const io=new IntersectionObserver(en=>en.forEach(x=>{if(x.isIntersecting){io.unobserve(x.target);add(x.target)}}),{rootMargin:"300px"});els.forEach(e=>io.observe(e))}
  else els.slice(0,40).forEach(add)}
 async function hikeBlock(el,la,lo){
  if(!el)return;el.innerHTML='<div class="wxl">Wetter am Startpunkt wird geladen …</div>';
  let d;try{const u="https://api.open-meteo.com/v1/forecast?latitude="+la+"&longitude="+lo+"&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,sunrise,sunset&forecast_days=16&timezone=auto";const r=await fetch(u);if(!r.ok)throw 0;d=await r.json()}catch(e){el.innerHTML='<div class="wxl">Wetter gerade nicht erreichbar.</div>';return}
  const H=d.hourly,today=d.daily.time[0],idx=[];H.time.forEach((t,i)=>{if(t.slice(0,10)===today)idx.push(i)});
  const T=idx.map(i=>H.temperature_2m[i]),mn=Math.min(...T),mx=Math.max(...T),rg=Math.max(mx-mn,1);
  const pts=T.map((t,i)=>[Math.round(i*(288/23)*10)/10,Math.round((58-(t-mn)/rg*46)*10)/10]);
  const at=h=>{const v=T[h];return v==null?"–":Math.round(v)+"°"};
  const nowH=new Date().getHours(),cx=pts[Math.min(nowH,pts.length-1)];
  const svg='<svg viewBox="0 0 288 76" class="hkc" role="img" aria-label="Temperaturverlauf heute"><polyline fill="none" stroke="var(--aare,#0e7c86)" stroke-width="2.5" stroke-linejoin="round" points="'+pts.map(p=>p.join(",")).join(" ")+'"/>'+(cx?'<circle cx="'+cx[0]+'" cy="'+cx[1]+'" r="4" fill="#e8743b"/>':'')+[6,12,18].map(h=>'<text x="'+Math.round(h*(288/23))+'" y="74" text-anchor="middle" font-size="9" fill="currentColor" opacity=".6">'+h+' Uhr</text>').join("")+'</svg>';
  let days=7;
  const draw=()=>{const last=d.daily.time[days-1];
   el.innerHTML='<div class="hkw-h"><b>🌦️ Wetter am Startpunkt</b> <span class="ss">'+Math.round(d.current.temperature_2m)+'° jetzt · '+esc(WMO(d.current.weather_code)[1])+' · Wind '+Math.round(d.current.wind_speed_10m)+' km/h</span></div>'+
    '<div class="hkw-t"><span>Morgens <b>'+at(7)+'</b></span><span>Mittags <b>'+at(13)+'</b></span><span>Abends <b>'+at(19)+'</b></span><span>Nachts <b>'+at(2)+'</b></span></div>'+svg+
    '<div class="ss" style="margin:2px 0 6px">Heute '+Math.round(mn)+'° bis '+Math.round(mx)+'° · ☀️ '+d.daily.sunrise[0].slice(11)+' – '+d.daily.sunset[0].slice(11)+'</div>'+
    strip(d,null,last)+'<div class="seg" style="margin-top:6px"><button type="button" class="chip'+(days===7?" on":"")+'" data-dd="7">7 Tage</button><button type="button" class="chip'+(days===16?" on":"")+'" data-dd="16">16 Tage</button></div>';
   bindBand(el);el.querySelectorAll("[data-dd]").forEach(b=>b.onclick=()=>{days=+b.dataset.dd;draw()})};
  draw()}
 (()=>{const st=document.createElement("style");st.textContent=".hkw{margin-top:5px;font-size:13px;display:flex;gap:6px;align-items:baseline;flex-wrap:wrap;color:var(--ink)}.hkwi{font-size:16px}.hkwl{font-size:11px;opacity:.6}.hkwp{font-size:12px;opacity:.85}.hkwx{margin:10px 0;padding:10px;border:1px solid var(--line,#d6e4e2);border-radius:14px;background:var(--card)}.hkw-h{display:flex;flex-direction:column;margin-bottom:6px}.hkw-t{display:flex;gap:12px;flex-wrap:wrap;font-size:13px;margin-bottom:2px}.hkc{width:100%;height:auto;display:block;color:var(--ink)}";document.head.appendChild(st)})();
 // --- Pollen: Werte am Ort (Open-Meteo/CAMS, Europa) und Schweizer Pollenkarte (MeteoNews) ---
 const PN=[["alder_pollen","Erle"],["birch_pollen","Birke"],["grass_pollen","Gräser"],["mugwort_pollen","Beifuss"],["ragweed_pollen","Ambrosia"],["olive_pollen","Olive"]];
 const plv=v=>v<=0?["keine","#2e9b4a"]:v<20?["schwach","#c9a400"]:v<50?["mässig","#e8890c"]:v<200?["stark","#d6391f"]:["sehr stark","#8b1a6b"];
 async function pollen(el,lat,lon){
  if(!el)return;el.innerHTML='<div class="wxl">Pollen werden geladen …</div>';
  let d;try{const r=await fetch("https://air-quality-api.open-meteo.com/v1/air-quality?latitude="+lat+"&longitude="+lon+"&hourly="+PN.map(p=>p[0]).join(",")+"&forecast_days=3&timezone=auto");if(!r.ok)throw 0;d=await r.json()}catch(e){el.innerHTML='';return}
  const H=d.hourly,days=[...new Set(H.time.map(t=>t.slice(0,10)))].slice(0,3);
  const mx=(k,day)=>{let m=null;H.time.forEach((t,i)=>{if(t.slice(0,10)===day&&H[k][i]!=null)m=Math.max(m==null?0:m,H[k][i])});return m};
  const has=PN.some(p=>mx(p[0],days[0])!=null);
  if(!has){el.innerHTML='<div class="wxl">🌼 Pollen: für diesen Ort gibt es keine Daten (nur Europa).</div>';return}
  const rows=PN.map(p=>[p[1],days.map(dy=>mx(p[0],dy))]).filter(r=>r[1].some(v=>v!=null&&v>0));
  const DN=["Heute","Morgen","Übermorgen"];
  el.innerHTML='<div class="pol"><b>🌼 Pollen in dieser Region</b>'+(rows.length?'<table>'+'<tr><th></th>'+days.map((_,i)=>'<th>'+DN[i]+'</th>').join("")+'</tr>'+rows.map(r=>'<tr><td>'+r[0]+'</td>'+r[1].map(v=>{if(v==null)return'<td>–</td>';const l=plv(v);return'<td><span class="pdot" style="background:'+l[1]+'"></span>'+l[0]+' <small>('+Math.round(v)+')</small></td>'}).join("")+'</tr>').join("")+'</table>':'<div class="ss" style="margin-top:4px"><span class="pdot" style="background:#2e9b4a"></span>Zurzeit keine Pollen in der Luft (Erle, Birke, Gräser, Beifuss, Ambrosia, Olive).</div>')+'<div class="ss" style="margin-top:4px">Pollen pro m³ Luft (Höchstwert des Tages) · Modell CAMS via Open-Meteo</div></div>'}
 function pollenMap(box){
  const day=n=>{const x=new Date(Date.now()+n*864e5);return x.getFullYear()+String(x.getMonth()+1).padStart(2,"0")+String(x.getDate()).padStart(2,"0")};
  const U=n=>"https://media.meteonews.net/pollen/chMap_829x630_c1/pollen_"+day(n)+"_1200.png";
  let n=0;const draw=()=>{box.innerHTML='<div class="polmap"><div class="seg">'+["Heute","Morgen","Übermorgen"].map((t,i)=>'<button type="button" class="chip'+(i===n?" on":"")+'" data-pd="'+i+'">'+t+'</button>').join("")+'<a class="chip" target="_blank" rel="noopener" href="https://meteonews.ch/de/Pollen/CCH/Schweiz" style="text-decoration:none">meteonews ↗</a></div><img alt="Pollenkarte Schweiz" src="'+U(n)+'" onerror="this.alt=\'Karte gerade nicht verfügbar\'"><div class="pleg"><span><i style="background:#2e9b4a"></i>keine</span><span><i style="background:#f0d21e"></i>schwach 1–20</span><span><i style="background:#f08c1e"></i>mässig 20–50</span><span><i style="background:#d6391f"></i>stark</span><span><i style="background:#8b1a6b"></i>sehr stark</span></div><div class="ss">Pollen pro m³ · Karte: MeteoNews (alle Pollenarten, nur Schweiz)</div></div>';box.querySelectorAll("[data-pd]").forEach(b=>b.onclick=()=>{n=+b.dataset.pd;draw()})};draw()}
 (()=>{const st=document.createElement("style");st.textContent=".pol{margin-top:12px;padding:10px 12px;border:1px solid var(--line,#d6e4e2);border-radius:14px;font-size:13px}.pol table{border-collapse:collapse;margin-top:6px;width:100%}.pol td,.pol th{padding:3px 6px 3px 0;text-align:left;font-weight:400}.pol th{font-size:11px;opacity:.65}.pdot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px;vertical-align:-1px}.polmap img{width:100%;max-width:560px;height:auto;display:block;margin:8px auto;border-radius:10px}.pleg{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:11px;justify-content:center}.pleg i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:4px}.polmap .seg{justify-content:center}";document.head.appendChild(st)})();
 // --- Unwetter-Warnung: prüft Sturmböen, Gewitter, Starkregen am Ort und in 20 km Umkreis (nur solange die App offen ist) ---
 const AK="events-wangen-alarm";
 const AL=()=>{try{return Object.assign({on:true,notify:false},JSON.parse(localStorage.getItem(AK)||"{}"))}catch(e){return{on:true,notify:false}}};
 const asv=o=>{try{localStorage.setItem(AK,JSON.stringify(o))}catch(e){}};
 const RICH=["Norden","Nordosten","Osten","Südosten","Süden","Südwesten","Westen","Nordwesten"];
 async function alarmScan(lat,lon){
  const pts=[[lat,lon,"hier"]];for(let i=0;i<8;i++){const a=i*Math.PI/4,d=20/111.2;pts.push([lat+Math.cos(a)*d,lon+Math.sin(a)*d/Math.cos(lat*Math.PI/180),"im "+RICH[i]+" (20 km)"])}
  const u="https://api.open-meteo.com/v1/forecast?latitude="+pts.map(p=>p[0].toFixed(3)).join(",")+"&longitude="+pts.map(p=>p[1].toFixed(3)).join(",")+"&hourly=wind_gusts_10m,precipitation,weather_code&forecast_days=2&timezone=auto";
  const r=await fetch(u);if(!r.ok)throw 0;let d=await r.json();if(!Array.isArray(d))d=[d];
  const now=Date.now(),out={};
  d.forEach((x,i)=>{const H=x.hourly;for(let k=0;k<H.time.length;k++){const t=Date.parse(H.time[k]);if(t<now-36e5||t>now+24*36e5)continue;
   const add=(ty,ic,tx,v)=>{const o=out[ty];if(!o||v>o.v)out[ty]={ty,ic,tx,v,t:H.time[k],w:pts[i][2]}};
   if(H.wind_gusts_10m[k]>=75)add("sturm","💨","Sturmböen bis "+Math.round(H.wind_gusts_10m[k])+" km/h",H.wind_gusts_10m[k]);
   if(H.weather_code[k]>=95)add("gewitter","⛈️","Gewitter"+(H.weather_code[k]>=96?" mit Hagel":""),H.weather_code[k]);
   if(H.precipitation[k]>=8)add("regen","🌧️","Starkregen: "+Math.round(H.precipitation[k])+" mm pro Stunde",H.precipitation[k])}});
  return Object.values(out)}
 const hhmm=t=>{const d=new Date(t),td=new Date();return (d.toDateString()===td.toDateString()?"heute ":"morgen ")+d.toLocaleTimeString("de-CH",{hour:"2-digit",minute:"2-digit"})+" Uhr"};
 async function alarmMount(el,pl){
  if(!el)return;const S=AL();
  const bar='<div class="alb"><label class="als"><input type="checkbox" id="al-on"'+(S.on?" checked":"")+'> 🚨 Unwetter-Warnung (20 km Umkreis)</label>'+(S.on&&"Notification" in window?'<button type="button" class="chip'+(S.notify&&Notification.permission==="granted"?" on":"")+'" id="al-n">🔔 Meldung aufs Handy</button>':'')+'</div>';
  el.innerHTML=bar+'<div id="al-res"></div>';
  const on=el.querySelector("#al-on");on.onchange=()=>{const s=AL();s.on=on.checked;asv(s);alarmMount(el,pl)};
  const nb=el.querySelector("#al-n");if(nb)nb.onclick=async()=>{const s=AL();if(s.notify){s.notify=false;asv(s);alarmMount(el,pl);return}let p=Notification.permission;if(p!=="granted")p=await Notification.requestPermission();s.notify=p==="granted";asv(s);if(p!=="granted")alert("Meldungen sind nicht erlaubt. Auf dem iPhone muss die App zuerst zum Home-Bildschirm hinzugefügt werden (Teilen → «Zum Home-Bildschirm»).");alarmMount(el,pl)};
  if(!S.on)return;
  const res=el.querySelector("#al-res");res.innerHTML='<div class="ss">Prüfe Unwetter …</div>';
  let w;try{w=await alarmScan(pl.lat,pl.lon)}catch(e){res.innerHTML='<div class="ss">Warnprüfung gerade nicht möglich.</div>';return}
  if(!w.length){res.innerHTML='<div class="alok">✅ Keine Sturm-, Gewitter- oder Starkregenwarnung in den nächsten 24 Stunden im Umkreis von 20 km.</div>';return}
  res.innerHTML='<div class="alw"><b>⚠️ Unwetter-Warnung</b>'+w.map(x=>'<div>'+x.ic+' <b>'+esc(x.tx)+'</b> · '+esc(x.w)+' · '+hhmm(x.t)+'</div>').join("")+'</div>';
  if(S.notify&&"Notification" in window&&Notification.permission==="granted"){const seen=JSON.parse(localStorage.getItem(AK+"-seen")||"{}");w.forEach(x=>{const k=x.ty+x.t.slice(0,13);if(seen[k])return;seen[k]=1;const tx=x.ic+" "+x.tx+" · "+x.w+" · "+hhmm(x.t);try{if(navigator.serviceWorker&&navigator.serviceWorker.ready)navigator.serviceWorker.ready.then(r=>r.showNotification("Unwetter-Warnung",{body:tx,tag:k})).catch(()=>new Notification("Unwetter-Warnung",{body:tx}));else new Notification("Unwetter-Warnung",{body:tx})}catch(e){try{new Notification("Unwetter-Warnung",{body:tx})}catch(_){}}});localStorage.setItem(AK+"-seen",JSON.stringify(seen))}}
 let alT=null;
 function alarm(root,pl){
  const m=root.querySelector("#sw-main");if(!m)return;let el=root.querySelector("#sw-alarm");if(!el){el=document.createElement("div");el.id="sw-alarm";m.parentNode.insertBefore(el,m)}
  alarmMount(el,pl);clearInterval(alT);alT=setInterval(()=>{if(document.getElementById("sw-alarm")&&AL().on)alarmMount(document.getElementById("sw-alarm"),pl)},15*60000)}
 (()=>{const st=document.createElement("style");st.textContent=".alb{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0}.als{font-size:13px;display:flex;gap:6px;align-items:center}.alw{background:#d6391f;color:#fff;border-radius:12px;padding:10px 12px;margin:6px 0;font-size:14px}.alw div{margin-top:4px}.alok{background:#e7f5ea;color:#1d6b33;border-radius:12px;padding:8px 12px;margin:6px 0;font-size:13px}";document.head.appendChild(st)})();
 window.WX={alarm,pollen,pollenMap,cardWx,hikeBlock,bindBand,HOME,esc,WMO,fd,geo,forecast,strip,nowHtml,block,ferien,mapBox,bindFs,links,windy,windyPage,webcams,mbPage,mbMap,mbWidget,coord};
})();
