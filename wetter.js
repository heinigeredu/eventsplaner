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
  el.innerHTML=(opt.now===false?'':nowHtml(d))+strip(d,opt.from,opt.to,opt.mark)+'<div class="wsub wband-h">↔ Zum nächsten Tag nach links wischen oder ziehen</div>';bindBand(el)}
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
 window.WX={bindBand,HOME,esc,WMO,fd,geo,forecast,strip,nowHtml,block,ferien,mapBox,bindFs,links,windy,windyPage,webcams,mbPage,mbMap,mbWidget,coord};
})();
