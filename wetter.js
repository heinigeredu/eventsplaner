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
 function strip(d,from,to,mark){const D=d.daily;let h='<div class="wxs">';
  for(let i=0;i<D.time.length;i++){if(from&&D.time[i]<from)continue;if(to&&D.time[i]>to)continue;const w=WMO(D.weather_code[i]);
   h+='<div class="wxd'+(mark&&mark.st&&D.time[i]>=mark.st&&D.time[i]<=mark.en?' mk':'')+'" title="'+esc(w[1])+'"><small>'+(i===0?"Heute":fd(D.time[i]))+'</small><span class="wi">'+w[0]+'</span><b>'+Math.round(D.temperature_2m_max[i])+'°</b><small>'+Math.round(D.temperature_2m_min[i])+'°</small><i>💧'+(D.precipitation_probability_max&&D.precipitation_probability_max[i]!=null?D.precipitation_probability_max[i]+"%":Math.round(D.precipitation_sum[i])+"mm")+'</i></div>'}
  return h+'</div>'}
 function nowHtml(d){const c=d.current,D=d.daily,w=WMO(c.weather_code);
  return '<div class="wxn"><span class="wbig">'+w[0]+'</span><div><div class="wt">'+Math.round(c.temperature_2m)+'°<small> gefühlt '+Math.round(c.apparent_temperature)+'°</small></div><div>'+esc(w[1])+' · Wind '+Math.round(c.wind_speed_10m)+' km/h</div><div class="wsub">Heute '+Math.round(D.temperature_2m_min[0])+'° – '+Math.round(D.temperature_2m_max[0])+'° · Regen '+(D.precipitation_probability_max[0]!=null?D.precipitation_probability_max[0]+'%':Math.round(D.precipitation_sum[0])+' mm')+' · ☀️ '+D.sunrise[0].slice(11)+' – '+D.sunset[0].slice(11)+'</div></div></div>'}
 // Karte mit Vollbild
 function mapBox(id,url,h){return '<div class="wmap" id="'+id+'"><iframe loading="lazy" title="Wetterkarte" src="'+esc(url)+'" style="height:'+h+'px" allowfullscreen></iframe><button type="button" class="chip wfs" data-fs="'+id+'">⛶ Vollbild</button></div>'}
 function bindFs(root){root.querySelectorAll("[data-fs]").forEach(b=>b.onclick=()=>{const el=document.getElementById(b.dataset.fs);if(!el)return;if(document.fullscreenElement){document.exitFullscreen();return}(el.requestFullscreen||el.webkitRequestFullscreen||function(){window.open(el.querySelector("iframe").src,"_blank")}).call(el)})}
 function links(a){return '<div class="wlk">'+a.map(x=>'<a class="chip" target="_blank" rel="noopener" href="'+esc(x[1])+'">'+x[0]+'</a>').join("")+'</div>'}
 // Gesamter Wetterblock für einen Ort (Start: Wangen, Ferien: Ferienort)
 async function block(el,pl,opt){
  opt=opt||{};const days=opt.days||7,id="wx"+Math.random().toString(36).slice(2,7);
  el.innerHTML='<div class="wxl">Wetter wird geladen …</div>';
  let d;try{d=await forecast(pl.lat,pl.lon,Math.max(days,7))}catch(e){el.innerHTML='<div class="wxl">Wetter gerade nicht erreichbar.</div>'+links([["meteoblue","https://www.meteoblue.com/de/wetter/woche/"+coord(pl.lat,pl.lon)]]);return}
  const mbDays=Math.min(14,days);
  el.innerHTML=(opt.now===false?'':nowHtml(d))+strip(d,opt.from,opt.to,opt.mark)
   +'<details class="wdet"'+(opt.open?" open":"")+'><summary>📊 Detailprognose meteoblue ('+mbDays+' Tage)</summary><iframe loading="lazy" title="meteoblue" class="wmb" src="'+esc(mbWidget("daily",pl.lat,pl.lon,mbDays))+'"></iframe></details>'
   +links([["meteoblue Woche",mbPage("woche",pl.lat,pl.lon)],["10 Tage",mbPage("10-tage",pl.lat,pl.lon)],["Heute",mbPage("heute",pl.lat,pl.lon)],["Karten",mbMap(pl.lat,pl.lon)]])}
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
 .wxs{display:flex;gap:6px;overflow-x:auto;padding:8px 2px;scroll-snap-type:x proximity}
 .wxd{flex:1 0 64px;text-align:center;background:var(--bg);border:1px solid var(--line);border-radius:14px;padding:8px 6px;display:flex;flex-direction:column;gap:2px;align-items:center;scroll-snap-align:start}
 .wxd.mk{background:#ffb30033;border-color:#f2a93b}.wxd .wi{font-size:26px;line-height:1.1}.wxd b{font-size:16px}.wxd small{color:var(--mut);font-size:12px}.wxd i{font-style:normal;font-size:11px;color:var(--lake)}
 .wxn{display:flex;gap:14px;align-items:center;margin:8px 0}.wxn .wbig{font-size:54px;line-height:1}.wxn .wt{font-size:34px;font-weight:800;line-height:1.05}.wxn .wt small{font-size:13px;font-weight:500;color:var(--mut)}
 .wsub{font-size:13px;color:var(--mut)}.wxl{color:var(--mut);padding:10px 0}
 .wmb{width:100%;height:430px;border:0;border-radius:12px;margin-top:8px;background:var(--bg)}
 .wdet{margin-top:8px}.wdet summary{cursor:pointer;font-weight:600;color:var(--aare2)}
 .wmap{position:relative;border-radius:14px;overflow:hidden;background:#0002}.wmap iframe{width:100%;border:0;display:block}
 .wmap .wfs{position:absolute;right:8px;bottom:8px;background:#fffe;color:#123;box-shadow:0 2px 8px #0004}
 .wmap:fullscreen iframe{height:100vh!important}.wmap:fullscreen .wfs{bottom:20px}
 .wlk{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.wlk a.chip{text-decoration:none;font-size:14px;padding:6px 12px}
 html[data-skin=nacht] .wxd{background:#0f1a1d}`;
 document.head.appendChild(css);
 window.WX={HOME,esc,WMO,fd,geo,forecast,strip,nowHtml,block,ferien,mapBox,bindFs,links,windy,windyPage,webcams,mbPage,mbMap,mbWidget,coord};
})();
