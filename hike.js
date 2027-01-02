// Bereich «Wanderungen»: suchen, merken, planen, als gemacht abhaken (Daten: wegwandern.ch, Stand 26.12.2026)
(function(){
 const root=document.getElementById("pg-wandern");if(!root)return;
 const MK="events-wangen-hike-marks",OK="events-wangen-hike-own",ORI=[47.2317,7.6522];
 let M={},OWN=[];try{M=JSON.parse(localStorage.getItem(MK)||"{}");OWN=JSON.parse(localStorage.getItem(OK)||"[]")}catch(e){}
 const sv=()=>{try{localStorage.setItem(MK,JSON.stringify(M));localStorage.setItem(OK,JSON.stringify(OWN))}catch(e){}};
 const rad=x=>x*Math.PI/180,dist=(a,b,c,d)=>{const h=Math.sin(rad(c-a)/2)**2+Math.cos(rad(a))*Math.cos(rad(c))*Math.sin(rad(d-b)/2)**2;return 2*6371*Math.asin(Math.sqrt(h))};
 const mins=h=>{const m=/^(\d+):(\d\d)/.exec(h||"");return m?+m[1]*60+ +m[2]:0};
 const fh=h=>{const m=mins(h);return m?Math.floor(m/60)+":"+String(m%60).padStart(2,"0")+" h":"–"};
 const all=()=>(window.HIKES||[]).concat(OWN).map(x=>{if(x.d==null&&x.la)x.d=Math.round(dist(ORI[0],ORI[1],x.la,x.lo));return x});
 let tab="all",F={q:"",KT:new Set(),RG:new Set(),km:0,AC:new Set(),dau:0,len:0,up:0,T:new Set(),sort:"d"};const FK="events-wangen-hike-filter";
 try{const f=JSON.parse(localStorage.getItem(FK)||"null");if(f)F=Object.assign(F,f,{T:new Set(f.T||[]),AC:new Set(f.AC||[]),KT:new Set(f.KT||[]),RG:new Set(f.RG||[])})}catch(e){}
 const svF=()=>{try{localStorage.setItem(FK,JSON.stringify(Object.assign({},F,{T:[...F.T],AC:[...F.AC],KT:[...F.KT],RG:[...F.RG]})))}catch(e){}};
 // Kartenbild: Swisstopo-Landeskarte (Fallback OpenStreetMap), 2×2 Kacheln um den Startpunkt
 function mapBox(h,w,ht,z,cls,C){C=C||2;if(!h.la)return '<div class="mapb '+(cls||"")+'" style="width:'+w+';height:'+ht+'px;display:flex;align-items:center;justify-content:center;font-size:30px">🥾</div>';
  const n=2**z,x=(h.lo+180)/360*n,r=rad(h.la),y=(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n,tx=Math.floor(x-C/2),ty=Math.floor(y-.5),px=(x-tx)*256,py=(y-ty)*256;let im="";
  for(let i=0;i<C;i++)for(let j=0;j<2;j++){const sw="https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-farbe/default/current/3857/"+z+"/"+(tx+i)+"/"+(ty+j)+".jpeg",osm="https://tile.openstreetmap.org/"+z+"/"+(tx+i)+"/"+(ty+j)+".png";
   im+='<img alt="" loading="lazy" referrerpolicy="no-referrer" src="'+sw+'" onerror="if(!this.dataset.f){this.dataset.f=1;this.src=\''+osm+'\'}else{this.closest(\'.mapb\').classList.add(\'nomap\')}" style="position:absolute;left:'+(i*256)+'px;top:'+(j*256)+'px;width:256px;height:256px">'}
  return '<div class="mapb '+(cls||"")+'" style="width:'+w+';height:'+ht+'px"><div class="mi" style="width:'+(C*256)+'px;left:calc(50% - '+px+'px);top:calc(50% - '+py+'px)">'+im+'</div><span class="pin">📍</span></div>'}
 const tg=T=>'<span class="tg '+esc(T||"")+'">'+esc(T||"–")+'</span>';
 const D=h=>M[h.u]||(M[h.u]={});
 const fmtD=d=>d?new Date(d+"T12:00").toLocaleDateString("de-CH",{weekday:"short",day:"numeric",month:"short",year:"numeric"}):"";
 const lv95=(la,lo)=>{const p=(la*3600-169028.66)/10000,l=(lo*3600-26782.5)/10000;
  return[2600072.37+211455.93*l-10938.51*l*p-0.36*l*p*p-44.54*l*l*l,1200147.07+308807.95*p+3745.25*l*l+76.63*p*p-194.56*l*l*p+119.79*p*p*p]};
 const swUrl=h=>{if(!h.la)return"https://map.geo.admin.ch/";const c=lv95(h.la,h.lo);return"https://map.geo.admin.ch/#/map?lang=de&center="+Math.round(c[0])+","+Math.round(c[1])+"&z=11&bgLayer=ch.swisstopo.pixelkarte-farbe&layers=ch.swisstopo.swisstlm3d-wanderwege"};
 const swEmbed=h=>{const c=lv95(h.la,h.lo);return"https://map.geo.admin.ch/#/embed?lang=de&center="+Math.round(c[0])+","+Math.round(c[1])+"&z=10&bgLayer=ch.swisstopo.pixelkarte-farbe&layers=ch.swisstopo.swisstlm3d-wanderwege&crosshair=marker&E="+Math.round(c[0])+"&N="+Math.round(c[1])};
 const BFX=[["🥾 Touren Schweiz","https://www.bergfex.ch/sommer/schweiz/touren/"],["📹 Webcams","https://www.bergfex.ch/schweiz/webcams/"],["🛏️ Unterkünfte","https://www.bergfex.ch/schweiz/unterkuenfte/"],["🌦️ Wetter","https://www.bergfex.ch/schweiz/wetter/"],["🥾 Outdooractive: Top 15 Schweiz","https://www.outdooractive.com/de/list/top-15-wanderungen-in-der-schweiz/263043788/"],["🏆 Outdooractive: Rank 100","https://www.outdooractive.com/de/list/outdooractive-rank-100/121051798/"],["🗺️ Outdooractive: Touren Schweiz","https://www.outdooractive.com/de/wanderungen/schweiz/wandern-in-der-schweiz/1443346/"],["✏️ Outdooractive: Routenplaner","https://www.outdooractive.com/de/routeplanner/"],["📖 Outdooractive: Reiseführer","https://www.outdooractive.com/de/travel-guide/"]];
 const bfx='<div class="card" style="padding:10px 12px"><button type="button" class="chip on" id="tourbtn" style="font-size:15px;padding:10px 14px;margin-bottom:10px">🧭 Tour planen & aufzeichnen (Distanz messen, GPS)</button><div style="font-weight:700;margin-bottom:6px">🏔️ Mehr Tourenideen: bergfex.ch und Outdooractive</div><div class="seg">'+BFX.map(x=>'<a class="chip" target="_blank" rel="noopener" style="text-decoration:none" href="'+x[1]+'">'+x[0]+' ↗</a>').join("")+'</div></div>';
 const mapUrl=h=>h.la?"https://www.google.com/maps/search/?api=1&query="+h.la+","+h.lo:"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(h.t);
 const oev=h=>h.la?"https://www.google.com/maps/dir/?api=1&origin=Wangen+an+der+Aare&destination="+h.la+","+h.lo+"&travelmode=transit":"";
 const msg=h=>"🥾 "+h.t+"\n⏱ "+fh(h.h)+" · ↔ "+h.km+" km · ⬆ "+h.a+" m · ⬇ "+h.ab+" m · "+(h.T||"")+(D(h).p?"\n📅 "+fmtD(D(h).p):"")+"\n🔗 "+h.u;
 function pass(h){
  if(F.q&&!(h.t+" "+(h.desc||"")).toLowerCase().includes(F.q.toLowerCase()))return false;
  if(F.km&&h.d!=null&&h.d>F.km)return false;
  if(F.KT.size&&!F.KT.has(h.kt))return false;
  if(F.RG.size&&!(h.rg||[]).some(x=>F.RG.has(x)))return false;
  if(F.AC.size&&!F.AC.has(h.ac||"H"))return false;
  if(F.dau&&mins(h.h)>F.dau*60)return false;
  if(F.len&&h.km>F.len)return false;
  if(F.up&&h.a>F.up)return false;
  if(F.T.size){const k=/^W?T([1-6])/.exec(h.T||"");const g=k?(+k[1]>=4?"T4":"T"+k[1]):"";if(!F.T.has(g))return false}
  return true}
 const cnt=t=>all().filter(h=>t==="w"?D(h).w:t==="p"?D(h).p&&!D(h).g:D(h).g).length;
 function card(h,i){const m=D(h);return '<div class="hk" data-i="'+i+'" style="position:relative"><button class="hstar'+(m.w?" on":"")+'" data-star="'+i+'" title="'+(m.w?"Aus Merkliste entfernen":"In Merkliste")+'" aria-label="Favorit">'+(m.w?"⭐":"☆")+'</button>'+mapBox(h,"110px",90,13,"thumb")+'<div style="flex:1;min-width:0"><h3>'+esc(h.t)+'</h3><div class="st"><span>'+tg(h.T)+'</span><span>⏱ '+fh(h.h)+'</span><span>↔ '+h.km+' km</span><span>⬆ '+h.a+' m</span><span>⬇ '+h.ab+' m</span>'+(h.d!=null?'<span>📍 '+h.d+' km von Wangen</span>':''+(h.ac==="S"?"":""))+'</div>'+(h.la?'<div class="hkw" data-la="'+h.la+'" data-lo="'+h.lo+'"></div>':'')+'<div style="margin-top:6px;font-size:13px">'+(m.w?'⭐ gemerkt ':'')+(m.p?'📅 '+fmtD(m.p)+(m.n?' ('+esc(m.p&&m.pers?m.pers+' Pers.':'')+')':'')+' ':'')+(m.g?'✅ gemacht':'')+'</div></div></div>'}
 // Startauswahl: Erdpyramiden von Euseigne in der Merkliste
 try{if(!localStorage.getItem("events-wangen-hike-seed1")){const u="https://wegwandern.ch/wanderung/erdpyramiden-von-euseigne-la-luette-val-dherens-eringertal-wandern/";(M[u]=M[u]||{}).w=1;localStorage.setItem("events-wangen-hike-seed1","1");sv()}}catch(e){}
 let list=[];
 function render(){
  const tabs=[["all","🥾 Alle",all().length],["w","⭐ Merkliste",cnt("w")],["p","📅 Mein Plan",cnt("p")],["g","✅ Gemacht",cnt("g")]];
  let items=all().filter(h=>tab==="all"?pass(h):tab==="w"?D(h).w:tab==="p"?D(h).p&&!D(h).g:D(h).g);
  const so={d:(a,b)=>(a.d||0)-(b.d||0),h:(a,b)=>mins(a.h)-mins(b.h),km:(a,b)=>a.km-b.km,a:(a,b)=>a.a-b.a,p:(a,b)=>(D(a).p||"9").localeCompare(D(b).p||"9")};
  svF();items.sort(tab==="p"?so.p:so[F.sort]);list=items;
  const KT={AG:"Aargau",AI:"Appenzell Innerrhoden",AR:"Appenzell Ausserrhoden",BE:"Bern",BL:"Basel-Landschaft",BS:"Basel-Stadt",FR:"Freiburg",GE:"Genf",GL:"Glarus",GR:"Graubünden",JU:"Jura",LU:"Luzern",NE:"Neuenburg",NW:"Nidwalden",OW:"Obwalden",SG:"St. Gallen",SH:"Schaffhausen",SO:"Solothurn",SZ:"Schwyz",TG:"Thurgau",TI:"Tessin",UR:"Uri",VD:"Waadt",VS:"Wallis",ZG:"Zug",ZH:"Zürich"};
 const ktCnt=()=>{const c={};(window.HIKES||[]).forEach(h=>{if(h.kt)c[h.kt]=(c[h.kt]||0)+1});return c};
 const rgCnt=()=>{const c={};(window.HIKES||[]).forEach(h=>(h.rg||[]).forEach(i=>c[i]=(c[i]||0)+1));return c};
 const rgName=id=>{for(const g of window.HREG||[]){if(g[1]===id)return g[0];for(const c of g[2])if(c[0]===id)return c[1]}return""};
 const opt=(arr,v,f)=>arr.map(x=>'<option value="'+x+'"'+(x==v?" selected":"")+'>'+f(x)+'</option>').join("");
  root.innerHTML='<div class="pg"><h2 class="pgh"><span class="pgname"></span></h2>'+
  '<div class="tabs" style="padding:0;margin:0 0 12px">'+tabs.map(t=>'<button class="tab'+(tab===t[0]?" on":"")+'" data-t="'+t[0]+'">'+t[1]+' <small>('+t[2]+')</small></button>').join("")+'</div>'+
  (tab==="all"?bfx:'')+
  (tab==="all"?'<div class="card"><div class="g2"><div><label>Suche</label><input id="hq" type="search" placeholder="Name, Ort, See …" value="'+esc(F.q)+'"></div>'+
  '<div style="grid-column:1/-1"><details id="hktd"'+(F.KT.size||F.ktOpen?" open":"")+'><summary style="cursor:pointer;font-weight:700;font-size:13px;color:var(--mut)">KANTONE '+(F.KT.size?'<span class="badge" style="background:var(--aare);color:#fff">'+F.KT.size+' gewählt</span>':'<span style="font-weight:400">(alle) – zum Wählen aufklappen</span>')+'</summary><div class="seg" style="margin-top:8px">'+(()=>{const c=ktCnt();return Object.keys(KT).filter(k=>c[k]).sort((a,b)=>KT[a].localeCompare(KT[b],"de")).map(k=>'<button class="chip'+(F.KT.has(k)?" on":"")+'" data-kt="'+k+'">'+KT[k]+' <small>('+c[k]+')</small></button>').join("")})()+(F.KT.size?'<button class="chip alt" id="ktclr">✕ alle Kantone</button>':'')+'</div></details></div>'+
  (window.HREG?'<div style="grid-column:1/-1"><details id="hrgd"'+(F.RG.size||F.rgOpen?" open":"")+'><summary style="cursor:pointer;font-weight:700;font-size:13px;color:var(--mut)">REGIONEN '+(F.RG.size?'<span class="badge" style="background:var(--aare);color:#fff">'+F.RG.size+' gewählt</span>':'<span style="font-weight:400">(alle) – zum Wählen aufklappen</span>')+'</summary>'+(()=>{const c=rgCnt();return window.HREG.map(g=>'<div style="margin-top:10px"><button class="chip alt" data-rgg="'+g[1]+'" style="font-weight:700">'+esc(g[0])+' (ganze Gruppe)</button><div class="seg" style="margin-top:6px">'+(g[2].length?g[2].map(r=>'<button class="chip'+(F.RG.has(r[0])?" on":"")+'" data-rg="'+r[0]+'">'+esc(r[1])+' <small>('+(c[r[0]]||0)+')</small></button>').join(""):'<button class="chip'+(F.RG.has(g[1])?" on":"")+'" data-rg="'+g[1]+'">'+esc(g[0])+' <small>('+(c[g[1]]||0)+')</small></button>')+'</div></div>').join("")})()+(F.RG.size?'<div class="seg" style="margin-top:10px"><button class="chip alt" id="rgclr">✕ alle Regionen</button></div>':'')+'</details></div>':'')+
  '<div><label>Umkreis um Wangen</label><select id="hkm">'+opt([0,10,20,30,40,50,60,80,100,150,200,300],F.km,x=>x?x+" km":"ganze Schweiz")+'</select></div>'+
  '<div><label>Dauer höchstens</label><select id="hdau">'+opt([0,1,2,3,4,5,6,8],F.dau,x=>x?x+" h":"egal")+'</select></div>'+
  '<div><label>Länge höchstens</label><select id="hlen">'+opt([0,5,10,15,20,25,30],F.len,x=>x?x+" km":"egal")+'</select></div>'+
  '<div><label>Aufstieg höchstens</label><select id="hup">'+opt([0,200,400,600,800,1000,1500],F.up,x=>x?x+" m":"egal")+'</select></div>'+
  '<div><label>Sortierung</label><select id="hso"><option value="d"'+(F.sort==="d"?" selected":"")+'>Nächste zuerst</option><option value="h"'+(F.sort==="h"?" selected":"")+'>Kürzeste Dauer</option><option value="km"'+(F.sort==="km"?" selected":"")+'>Kürzeste Strecke</option><option value="a"'+(F.sort==="a"?" selected":"")+'>Wenig Aufstieg</option></select></div></div>'+
  '<div class="seg" style="margin-top:10px"><span class="lbl" style="align-self:center;font-size:12px;color:var(--mut);font-weight:700">Art</span>'+[["H","🥾 Wandern"],["S","🎿 Schneeschuh"],["W","⛄ Winterwandern"]].map(a=>'<button class="chip'+(F.AC.has(a[0])?" on":"")+'" data-ac="'+a[0]+'">'+a[1]+'</button>').join("")+'</div>'+
  '<div class="seg" style="margin-top:8px"><span class="lbl" style="align-self:center;font-size:12px;color:var(--mut);font-weight:700">Schwierigkeit</span>'+["T1","T2","T3","T4"].map(t=>'<button class="chip'+(F.T.has(t)?" on":"")+'" data-sw="'+t+'">'+(t==="T4"?"T4+":t)+' '+({T1:"Spaziergang",T2:"Bergwandern",T3:"anspruchsvoll",T4:"alpin"})[t]+'</button>').join("")+'</div></div>':"")+
  '<div style="margin:4px 2px 10px;color:var(--mut)">'+items.length+' Wanderungen'+(F.KT.size?" in "+[...F.KT].map(k=>KT[k]).join(", "):"")+(F.RG.size?" · Regionen: "+[...F.RG].map(rgName).filter(Boolean).slice(0,4).join(", ")+(F.RG.size>4?" …":""):"")+(tab==="all"?(F.km?" im Umkreis von "+F.km+" km":((F.KT.size||F.RG.size)?"":" in der ganzen Schweiz")):"")+'</div>'+
  (items.length?items.map(card).join(""):'<div class="card" style="text-align:center;color:var(--mut)">'+(tab==="all"?"Keine Wanderung für diese Filter. Umkreis, Dauer oder Länge lockern.":"Noch nichts hier. Öffne eine Wanderung und tippe auf «Merken» oder «Planen».")+'</div>')+
  '<details class="card"><summary><b>Eigene Wanderung hinzufügen</b></summary><div class="g2" style="margin-top:10px"><div><label>Name</label><input id="on"></div><div><label>Link (optional)</label><input id="ou" placeholder="https://…"></div><div><label>Dauer (Std:Min)</label><input id="oh" placeholder="3:30"></div><div><label>Strecke km</label><input id="ok" type="number" step="0.1"></div><div><label>Aufstieg m</label><input id="oa" type="number"></div><div><label>Abstieg m</label><input id="oab" type="number"></div><div><label>Schwierigkeit</label><select id="oT"><option>T1</option><option>T2</option><option>T3</option><option>T4</option></select></div><div style="align-self:end"><button class="primary" id="oadd" style="width:100%">Hinzufügen</button></div></div></details>'+
  '<p class="note">Quelle: wegwandern.ch (Stand 26.12.2026). Zeiten und Zustand der Wege bitte vor dem Start prüfen. Merkliste und Planung bleiben auf diesem Gerät.</p></div>';
  document.querySelectorAll(".pgname").forEach(el=>el.textContent=window.seiteName?window.seiteName():"Wanderungen");
  root.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{tab=b.dataset.t;render()});
  root.querySelectorAll("[data-kt]").forEach(b=>b.onclick=()=>{const t=b.dataset.kt;F.KT.has(t)?F.KT.delete(t):F.KT.add(t);F.ktOpen=true;render()});
  root.querySelectorAll("[data-rg]").forEach(b=>b.onclick=()=>{const t=+b.dataset.rg;F.RG.has(t)?F.RG.delete(t):F.RG.add(t);F.rgOpen=true;render()});
  root.querySelectorAll("[data-rgg]").forEach(b=>b.onclick=()=>{const g=window.HREG.find(x=>x[1]===+b.dataset.rgg),ids=[g[1]].concat(g[2].map(c=>c[0])),all=ids.every(i=>F.RG.has(i));ids.forEach(i=>all?F.RG.delete(i):F.RG.add(i));F.rgOpen=true;render()});
  const rc=document.getElementById("rgclr");if(rc)rc.onclick=()=>{F.RG.clear();render()};
  const rd=document.getElementById("hrgd");if(rd)rd.ontoggle=()=>{F.rgOpen=rd.open;svF()};
  const kc=document.getElementById("ktclr");if(kc)kc.onclick=()=>{F.KT.clear();render()};
  const kd=document.getElementById("hktd");if(kd)kd.ontoggle=()=>{F.ktOpen=kd.open;svF()};
  root.querySelectorAll("[data-ac]").forEach(b=>b.onclick=()=>{const t=b.dataset.ac;F.AC.has(t)?F.AC.delete(t):F.AC.add(t);render()});
  root.querySelectorAll("[data-sw]").forEach(b=>b.onclick=()=>{const t=b.dataset.sw;F.T.has(t)?F.T.delete(t):F.T.add(t);render()});
  const bind=(id,k,n)=>{const e=document.getElementById(id);if(e)e.onchange=()=>{F[k]=n?+e.value:e.value;render()}};bind("hkm","km",1);bind("hdau","dau",1);bind("hlen","len",1);bind("hup","up",1);bind("hso","sort",0);
  const q=document.getElementById("hq");if(q){q.oninput=()=>{F.q=q.value;clearTimeout(q._t);q._t=setTimeout(()=>{render();const n=document.getElementById("hq");n.focus();n.setSelectionRange(n.value.length,n.value.length)},350)}}
  root.querySelectorAll(".hk").forEach(c=>c.onclick=()=>open(list[+c.dataset.i]));
  if(window.WX&&WX.cardWx)WX.cardWx(root);
  const tb=document.getElementById("tourbtn");if(tb)tb.onclick=()=>window.Tour&&Tour.open();
  root.querySelectorAll("[data-star]").forEach(b=>b.onclick=e=>{e.stopPropagation();const h=list[+b.dataset.star],m=D(h);m.w=!m.w;if(!m.w)delete m.w;sv();render()});
  const oa=document.getElementById("oadd");if(oa)oa.onclick=()=>{const t=document.getElementById("on").value.trim();if(!t)return;OWN.push({t,u:document.getElementById("ou").value.trim()||"own:"+Date.now(),T:document.getElementById("oT").value,h:document.getElementById("oh").value.trim(),km:+document.getElementById("ok").value||0,a:+document.getElementById("oa").value||0,ab:+document.getElementById("oab").value||0,own:1});sv();render()}
 }
 function open(h){
  const m=D(h);
  $("dlg").innerHTML='<button class="x" id="dx" aria-label="Schliessen">✕</button><div style="position:relative">'+mapBox(h,"100%",210,13,"hero2",5)+'<a href="'+swUrl(h)+'" target="_blank" rel="noopener" style="position:absolute;right:10px;bottom:10px;background:#fffd;color:#0a5b63;padding:6px 10px;border-radius:10px;font-size:12px;font-weight:700;text-decoration:none">🗺 Swisstopo gross ↗</a></div>'+(h.img?'<img src="https://wegwandern.ch/wp-content/uploads/'+esc(h.img)+'" alt="" referrerpolicy="no-referrer" style="width:100%;max-height:260px;object-fit:cover;display:block" onerror="this.remove()">':'')+
  '<div class="body"><h2>'+esc(h.t)+'</h2><div>'+tg(h.T)+(h.k?'<span class="tag">'+esc(h.k)+'</span>':'')+(h.d!=null?'<span class="tag km">'+h.d+' km von Wangen</span>':'')+'</div>'+
  '<div class="rows"><b>Dauer</b><span>'+fh(h.h)+'</span><b>Strecke</b><span>'+h.km+' km</span><b>Aufstieg</b><span>'+h.a+' m</span><b>Abstieg</b><span>'+h.ab+' m</span></div>'+
  (h.la?'<div id="hkwx" class="hkwx"></div>':'')+
  (h.desc?'<p class="desc">'+esc(h.desc)+'</p>':'')+
  (h.la?'<iframe class="map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Swisstopo-Karte mit Wanderwegen" src="'+swEmbed(h)+'"></iframe>':'')+
  '<div class="card" style="margin:10px 0 0;padding:10px;box-shadow:none;border:1px solid var(--line)"><div class="g2"><div><label>Geplant am</label><input type="date" id="hp" value="'+esc(m.p||"")+'"></div><div><label>Personen</label><input type="number" min="1" id="hpe" value="'+esc(m.pers||"")+'"></div><div style="grid-column:1/-1"><label>Notiz (Treffpunkt, Mitnehmen …)</label><input id="hn" value="'+esc(m.n||"")+'"></div></div></div>'+
  '<div class="btns"><button class="mkb w'+(m.w?" on":"")+'" id="hw">'+(m.w?"⭐ Gemerkt":"☆ Merken")+'</button><button class="mkb p'+(m.p?" on":"")+'" id="hpl">'+(m.p?"📅 Plan speichern":"📅 Planen")+'</button><button class="mkb p'+(m.g?" on":"")+'" id="hg">'+(m.g?"✅ Gemacht":"Als gemacht markieren")+'</button></div>'+
  '<div class="btns">'+(h.u&&!h.u.startsWith("own:")?'<a href="'+esc(h.u)+'" target="_blank" rel="noopener">Zur Seite wegwandern.ch ↗</a>':'')+(h.gpx?'<a href="'+esc(h.gpx)+'" target="_blank" rel="noopener">GPX-Track ↗</a>':'')+'<a href="#" id="htour">🧭 In Tourenplaner einbauen</a><a href="'+swUrl(h)+'" target="_blank" rel="noopener">🗺 Swisstopo mit Wanderwegen ↗</a><a href="'+mapUrl(h)+'" target="_blank" rel="noopener">Google Maps ↗</a>'+(oev(h)?'<a href="'+oev(h)+'" target="_blank" rel="noopener">🚆 Anreise mit ÖV ↗</a>':'')+'<button class="sec" id="hsh">📤 An Freund senden</button><button class="sec" id="hic">📆 In Kalender (.ics)</button>'+(h.own?'<button class="sec" id="hdel">Löschen</button>':'')+'<button class="sec" id="dc">Schliessen</button></div></div>';
  $("ov").classList.add("on");document.body.style.overflow="hidden";
  if(h.la&&window.WX&&WX.hikeBlock)WX.hikeBlock($("hkwx"),h.la,h.lo);
  const save=()=>{m.p=$("hp").value;m.pers=$("hpe").value;m.n=$("hn").value.trim();if(!m.p)delete m.p;sv()};
  $("dx").onclick=$("dc").onclick=closeDlg;
  $("htour").onclick=ev=>{ev.preventDefault();closeDlg();window.Tour&&Tour.addHike(h)};
  $("hw").onclick=()=>{m.w=!m.w;if(!m.w)delete m.w;save();open(h);render()};
  $("hpl").onclick=()=>{save();if(!m.p){$("hp").focus();return}open(h);render()};
  $("hg").onclick=()=>{m.g=!m.g;if(!m.g)delete m.g;save();open(h);render()};
  $("hsh").onclick=async()=>{save();const t=msg(h);if(navigator.share){try{await navigator.share({title:h.t,text:t});return}catch(e){if(e&&e.name==="AbortError")return}}window.open("https://wa.me/?text="+encodeURIComponent(t),"_blank","noopener")};
  $("hic").onclick=()=>{save();const d=m.p||new Date().toISOString().slice(0,10);if(window.dlIcs)dlIcs([{key:"hike"+h.u,d1:d,d2:d,t1:null,t2:null,title:"🥾 "+h.t,place:"Wanderung",note:fh(h.h)+", "+h.km+" km, "+h.a+" m aufwärts"+(m.n?" – "+m.n:""),src:[{u:h.u}]}],"wanderung-"+d+".ics")};
  const dl=$("hdel");if(dl)dl.onclick=()=>{OWN=OWN.filter(x=>x!==h);delete M[h.u];sv();closeDlg();render()};
 }
 window.addEventListener("seite",e=>{if(e.detail==="wandern")render()});
 if(!root.hidden)render();
})();
