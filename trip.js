// Bereich «Ferien»: Reisedaten, Personen, Anbieter-Vergleich mit Endpreis-Berechnung
(function(){
 const root=document.getElementById("pg-ferien");if(!root)return;
 const K="events-wangen-trip-v1";
 const PROV=[
  {id:"booking",n:"Booking.com",c:["#003b95","#0066d9"],typ:"Unterkunft",mod:"nacht",flug:"sep",fl:"✈️ Flug separat buchen",u:"https://www.booking.com/",ico:"🏨"},
  {id:"hotelplan",n:"Hotelplan",c:["#e4002b","#a30020"],typ:"Pauschalreise",mod:"pp",flug:"inkl",fl:"✈️ Flug inklusive möglich",u:"https://www.hotelplan.ch/",ico:"🏖️"},
  {id:"schneider",n:"Schneider Reisen",c:["#0a7a4b","#065a37"],typ:"Carreise",mod:"pp",flug:"nein",fl:"🚌 Carreise – kein Flug nötig",u:"https://www.schneider-reisen.ch/",ico:"🚌"},
  {id:"gerber",n:"Gerber Car Reisen",c:["#7a2a8c","#531c61"],typ:"Carreise",mod:"pp",flug:"nein",fl:"🚌 Carreise – kein Flug nötig",u:"https://www.gerber-reisen.ch/",ico:"🚐"},
  {id:"eurobus",n:"Eurobus",c:["#c8102e","#8f0b21"],typ:"Carreise",mod:"pp",flug:"nein",fl:"🚌 Carreise – kein Flug nötig",u:"https://www.eurobus.ch/",ico:"🚌",sitz:"Bern · Biel · Windisch"},
  {id:"gast",n:"Gast Reisen (Utzenstorf)",c:["#1d4ed8","#1e3a8a"],typ:"Carreise",mod:"pp",flug:"nein",fl:"🚌 Carreise – kein Flug nötig",u:"https://www.gast.ch/",ico:"🚌",sitz:"Utzenstorf (bei Solothurn)"},
  {id:"born",n:"Born Reisen",c:["#0f766e","#115e59"],typ:"Carreise",mod:"pp",flug:"nein",fl:"🚌 Carreise – kein Flug nötig",u:"https://www.born-reisen.ch/de",ico:"🚌",sitz:"Olten"},
  {id:"wyss",n:"Wyss Reisen",c:["#b45309","#78350f"],typ:"Carreise",mod:"pp",flug:"nein",fl:"🚌 Carreise – kein Flug nötig",u:"https://www.wyss-reisen.ch/",ico:"🚌",sitz:"Region Solothurn"},
  {id:"bader",n:"Badertscher Reisen",c:["#9d174d","#701a46"],typ:"Carreise",mod:"pp",flug:"nein",fl:"🚌 Carreise – kein Flug nötig",u:"https://www.badertscher-reisen.ch/",ico:"🚌",sitz:"Bern"},
  {id:"migros",n:"Migros Ferien",c:["#ff6600","#c24e00"],typ:"Pauschalreise",mod:"pp",flug:"inkl",fl:"✈️ Flug inklusive möglich",u:"https://www.migros-ferien.ch/",ico:"🛒",sitz:"Gross-Anbieter · Schweiz",big:1},
  {id:"tui",n:"TUI Suisse",c:["#d40e14","#9b0a0e"],typ:"Pauschalreise",mod:"pp",flug:"inkl",fl:"✈️ Flug inklusive möglich",u:"https://www.tui.ch/de",ico:"🌴",sitz:"Gross-Anbieter · Schweiz",big:1},
  {id:"kuoni",n:"Kuoni",c:["#1b4f9c","#123a75"],typ:"Pauschalreise",mod:"pp",flug:"inkl",fl:"✈️ Flug inklusive möglich",u:"https://www.kuoni.ch/",ico:"🧳",sitz:"Gross-Anbieter · Fernreisen",big:1},
  {id:"knecht",n:"Knecht Reisen",c:["#0e7490","#0a5568"],typ:"Pauschalreise",mod:"pp",flug:"inkl",fl:"✈️ Flug inklusive möglich",u:"https://www.knecht-reisen.ch/",ico:"🧭",sitz:"Gross-Anbieter · Brugg AG",big:1},
  {id:"globe",n:"Globetrotter",c:["#15803d","#0f5f2c"],typ:"Pauschalreise",mod:"pp",flug:"inkl",fl:"✈️ Flug inklusive möglich",u:"https://www.globetrotter.ch/",ico:"🎒",sitz:"Fern- &amp; Individualreisen",big:1},
  {id:"univ",n:"Universal Travel",c:["#7c3aed","#5b21b6"],typ:"Pauschalreise",mod:"pp",flug:"inkl",fl:"✈️ Flug inklusive möglich",u:"https://www.universaltravel.ch/",ico:"🌍",sitz:"Flugreisen",big:1},
  {id:"edel",n:"Edelweiss (Flug)",c:["#dc2626","#991b1b"],typ:"Pauschalreise",mod:"pp",flug:"inkl",fl:"✈️ Flug inklusive möglich",u:"https://www.edelweiss.ch/",ico:"✈️",sitz:"Fluggesellschaft",big:1},
  {id:"eigen",n:"Anderer Anbieter",c:["#475569","#334155"],typ:"Eigene Eingabe",mod:"total",flug:"offen",fl:"Flug: selbst angeben",u:"",ico:"➕"}];
 const FL={nein:"🚌 Kein Flug nötig",inkl:"✈️ Flug inklusive",sep:"✈️ Flug separat",offen:"❓ Flug noch offen"};
 const DEST="Rimini|Italien;Riccione|Italien;Cattolica|Italien;Bellaria|Italien;Lignano|Italien;Jesolo|Italien;Venedig|Italien;Gardasee|Italien;Lago Maggiore|Italien;Comer See|Italien;Rom|Italien;Florenz|Italien;Toskana|Italien;Neapel|Italien;Amalfiküste|Italien;Sorrent|Italien;Sizilien|Italien;Sardinien|Italien;Südtirol|Italien;Ischia|Italien;Cinque Terre|Italien;Mailand|Italien;Verona|Italien;Mallorca|Spanien;Menorca|Spanien;Ibiza|Spanien;Barcelona|Spanien;Costa Brava|Spanien;Costa del Sol|Spanien;Peníscola|Spanien;Benidorm|Spanien;Salou|Spanien;Lloret de Mar|Spanien;Madrid|Spanien;Valencia|Spanien;Sevilla|Spanien;Andalusien|Spanien;Teneriffa|Spanien;Gran Canaria|Spanien;Fuerteventura|Spanien;Lanzarote|Spanien;Paris|Frankreich;Nizza|Frankreich;Cannes|Frankreich;Côte d'Azur|Frankreich;Provence|Frankreich;Bretagne|Frankreich;Elsass|Frankreich;Korsika|Frankreich;Lissabon|Portugal;Algarve|Portugal;Porto|Portugal;Madeira|Portugal;Kreta|Griechenland;Rhodos|Griechenland;Korfu|Griechenland;Santorini|Griechenland;Athen|Griechenland;Kos|Griechenland;Antalya|Türkei;Istanbul|Türkei;Side|Türkei;Bodrum|Türkei;Istrien|Kroatien;Dubrovnik|Kroatien;Split|Kroatien;Rovinj|Kroatien;Hvar|Kroatien;Wien|Österreich;Salzburg|Österreich;Tirol|Österreich;Kärnten|Österreich;Berlin|Deutschland;Hamburg|Deutschland;München|Deutschland;Nordsee|Deutschland;Ostsee|Deutschland;Rügen|Deutschland;Prag|Tschechien;Budapest|Ungarn;Krakau|Polen;London|Grossbritannien;Schottland|Grossbritannien;Edinburgh|Grossbritannien;Irland|Irland;Dublin|Irland;Amsterdam|Niederlande;Holland|Niederlande;Brüssel|Belgien;Kopenhagen|Dänemark;Norwegen|Norwegen;Nordkap|Norwegen;Stockholm|Schweden;Island|Island;Malta|Malta;Zypern|Zypern;Ägypten|Ägypten;Hurghada|Ägypten;Marokko|Marokko;Marrakesch|Marokko;Tunesien|Tunesien;Djerba|Tunesien;Dubai|Vereinigte Arabische Emirate;Malediven|Malediven;Thailand|Thailand;Phuket|Thailand;Bali|Indonesien;Japan|Japan;New York|USA;Florida|USA;Kalifornien|USA;Kanada|Kanada;Mexiko|Mexiko;Kuba|Kuba;Dominikanische Republik|Dominikanische Republik;Kapverden|Kapverden;Südafrika|Südafrika;Namibia|Namibia;Slowenien|Slowenien;Montenegro|Montenegro;Albanien|Albanien;Bulgarien|Bulgarien;Rumänien|Rumänien;Gardaland|Italien;Europa-Park|Deutschland;Disneyland Paris|Frankreich".split(";").map(x=>x.split("|"));
 const REG={"Europa":[["Italien – Adria (Rimini)","Rimini Adria Italien"],["Italien – Gardasee & Norditalien","Gardasee Italien"],["Italien – Toskana & Süden","Toskana Italien"],["Südfrankreich & Côte d’Azur","Südfrankreich Côte d'Azur"],["Frankreich – Bretagne & Atlantik","Bretagne Frankreich"],["Spanien – Costa Brava & Katalonien","Costa Brava Spanien"],["Spanien – Mallorca & Balearen","Mallorca"],["Spanien – Andalusien & Costa del Sol","Andalusien Costa del Sol"],["Portugal","Portugal"],["Kroatien – Istrien & Dalmatien","Kroatien"],["Griechenland – Inseln","Griechenland"],["Türkei – Riviera","Türkei Antalya"],["Österreich – Tirol & Berge","Tirol Österreich"],["Österreich – Wien & Salzburg","Wien Salzburg"],["Deutschland – Nord- & Ostsee","Nordsee Ostsee Deutschland"],["Deutschland – Städte","Berlin Hamburg München"],["Niederlande & Belgien","Niederlande Belgien"],["Grossbritannien & Irland","England Schottland Irland"],["Skandinavien & Norwegen","Norwegen Schweden"],["Polen, Tschechien & Ungarn","Prag Budapest Polen"],["Malta & Zypern","Malta Zypern"],["Schweiz – Berge & Seen","Schweiz"]],
  "Weltweit":[["Afrika – Ägypten, Marokko, Tunesien","Ägypten Marokko"],["Afrika – Kapverden & Südafrika","Kapverden Südafrika"],["Asien – Thailand & Südostasien","Thailand"],["Asien – Indien, Sri Lanka, Malediven","Malediven Sri Lanka"],["Asien – Japan & Ostasien","Japan"],["Naher Osten – Dubai & Oman","Dubai Oman"],["Nordamerika – USA & Kanada","USA Kanada"],["Mittel- & Südamerika, Karibik","Karibik Mexiko"],["Australien & Ozeanien","Australien Neuseeland"]]};
 const MON=["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
 let S={ziel:"",region:"",favR:[],tab:"plan",mode:"sasa",start:"",kw:"",jahr:new Date().getFullYear()+ (new Date().getMonth()>8?1:0),tage:8,end:"",ad:2,ch:0,ages:[],rooms:1,tol:1,offers:[],cur:{},ferien:[],win:null,startOffen:false,tageOffen:false,tmin:"",tmax:""};
 try{Object.assign(S,JSON.parse(localStorage.getItem(K)||"{}"))}catch(e){}
 const sv=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
 const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
 const addD=(s,n)=>{const d=new Date(s+"T12:00");d.setDate(d.getDate()+n);return iso(d)};
 const wd=s=>new Date(s+"T12:00").toLocaleDateString("de-CH",{weekday:"short",day:"numeric",month:"short",year:"numeric"});
 const chf=n=>"CHF "+(Math.round(n)).toLocaleString("de-CH").replace(/’/g,"’");
 function isoWeek1(y){const d=new Date(y,0,4,12);const day=(d.getDay()+6)%7;d.setDate(d.getDate()-day);return d}
 function kwStart(y,w){const d=isoWeek1(y);d.setDate(d.getDate()+(w-1)*7);return iso(d)}
 function kwOf(s){const d=new Date(s+"T12:00");d.setDate(d.getDate()+3-((d.getDay()+6)%7));const y=d.getFullYear();const w=1+Math.round(((d-isoWeek1(y))/864e5-0)/7);return[w,y]}
 function snap(s,wdn){let d=new Date(s+"T12:00");while(d.getDay()!==wdn)d.setDate(d.getDate()+1);return iso(d)}
 function dates(){let st=S.start,en="";
  if(S.mode==="kw"&&S.kw){st=kwStart(+S.jahr,+S.kw)}
  else if(S.mode==="sasa"&&st)st=snap(st,6);else if(S.mode==="soso"&&st)st=snap(st,0);
  if(!st)return{};
  if(S.mode==="frei"){en=S.end||addD(st,S.tage-1);const t=Math.max(1,Math.round((new Date(en+"T12:00")-new Date(st+"T12:00"))/864e5)+1);return{st,en,tage:t,n:t-1}}
  en=addD(st,Math.max(1,+S.tage)-1);return{st,en,tage:+S.tage,n:+S.tage-1}}
 const pers=()=>(+S.ad||0)+(+S.ch||0);
 function calc(o){const dt=dates(),n=Math.max(0,dt.n||0),P=pers(),nu=v=>+v||0;let base=0;
  if(o.mod==="nacht")base=nu(o.pn)*Math.max(1,+S.rooms)*n;
  else if(o.mod==="pp")base=nu(o.pa)*(+S.ad||0)+nu(o.pk)*(+S.ch||0)+nu(o.ez)*nu(o.nez);
  else base=nu(o.tot);
  const fl=o.flug==="sep"?nu(o.fp)*P:0;
  const ex=nu(o.tr)+nu(o.ins)*P+nu(o.ku)*(+S.ad||0)*n;
  const tot=base+fl+ex-nu(o.rab);return{base,fl,ex,tot,pp:P?tot/P:0,pt:(dt.tage)?tot/dt.tage:0}}
 const prov=id=>PROV.find(p=>p.id===id)||PROV[4];
 function bookingUrl(){const dt=dates();let u="https://www.booking.com/searchresults.de.html?ss="+encodeURIComponent(S.ziel||"");if(dt.st)u+="&checkin="+dt.st+"&checkout="+dt.en;u+="&group_adults="+(+S.ad||1)+"&no_rooms="+(+S.rooms||1)+"&group_children="+(+S.ch||0);(S.ages||[]).slice(0,+S.ch||0).forEach(a=>u+="&age="+(+a||5));return u}
 const summary=()=>{const dt=dates();return "Ferien"+(S.ziel?" in "+S.ziel:"")+(dt.st?": "+wd(dt.st)+" – "+wd(dt.en)+" ("+dt.tage+" Tage / "+dt.n+" Nächte)":"")+", "+S.ad+" Erwachsene"+(+S.ch?", "+S.ch+" Kinder"+(S.ages&&S.ages.length?" ("+S.ages.slice(0,S.ch).join("/")+" J.)":""):"")+", "+S.rooms+" Zimmer"};
 function field(id,lab,val,ph,type){return '<div><label>'+lab+'</label><input data-f="'+id+'" type="'+(type||"number")+'" step="any" min="0" value="'+esc(val==null?"":val)+'"'+(ph?' placeholder="'+ph+'"':"")+'></div>'}
 function offerFields(o){const p=prov(o.prov);let h='';
  h+='<div><label>Name / Hotel / Reise</label><input data-f="name" type="text" value="'+esc(o.name||"")+'"></div>';
  if(o.mod==="nacht")h+=field("pn","Preis pro Zimmer und Nacht (CHF)",o.pn,"z.B. 140");
  if(o.mod==="pp")h+=field("pa","Preis pro Erwachsener (CHF)",o.pa,"z.B. 1290")+field("pk","Preis pro Kind (CHF)",o.pk,"0 = gratis")+field("ez","Einzelzimmer-Zuschlag (CHF)",o.ez)+field("nez","Anzahl Einzelzimmer",o.nez);
  if(o.mod==="total")h+=field("tot","Gesamtpreis (CHF)",o.tot,"");
  h+='<div><label>Flug</label><select data-f="flug">'+Object.keys(FL).map(k=>'<option value="'+k+'"'+(o.flug===k?" selected":"")+'>'+FL[k]+'</option>').join("")+'</select></div>';
  if(o.flug==="sep")h+=field("fp","Flug pro Person (CHF)",o.fp);
  h+=field("tr","Transfer / Anreise total (CHF)",o.tr)+field("ins","Versicherung pro Person (CHF)",o.ins)+field("ku","Kurtaxe pro Erw. und Nacht (CHF)",o.ku)+field("rab","Rabatt / Gutschein (CHF)",o.rab);
  h+='<div><label>Link zum Angebot</label><input data-f="url" type="text" value="'+esc(o.url||"")+'" placeholder="https://…"></div>';
  h+='<div style="grid-column:1/-1"><label>Notiz</label><input data-f="note" type="text" value="'+esc(o.note||"")+'"></div>';return h}
 function newCur(pid){const p=prov(pid);return{prov:pid,mod:p.mod,flug:p.flug}}
 const termOf=l=>{for(const g in REG){const r=REG[g].find(x=>x[0]===l);if(r)return r[1]}return l};
 function tabsH(){const nf=S.offers.filter(o=>o.fav).length+S.favR.length,np=S.offers.filter(o=>o.plan).length;
  return '<div class="tabs" style="padding:0;margin:0 0 12px">'+[["plan","✈️ Planen",""],["fav","⭐ Merkliste","("+nf+")"],["mein","📅 Mein Plan","("+np+")"]].map(t=>'<button class="tab'+(S.tab===t[0]?" on":"")+'" data-tab="'+t[0]+'">'+t[1]+' <small>'+t[2]+'</small></button>').join("")+'</div>'}
 function bindTabs(){root.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{S.tab=b.dataset.tab;sv();render()})}
 function offerRows(L,withDel){return L.length?'<table><tr><th>Angebot</th><th>Flug</th><th>Endpreis</th><th></th></tr>'+L.map(o=>{const p=prov(o.prov),r=calc(o);return '<tr><td><b>'+p.ico+' '+esc(p.n)+'</b><br>'+esc(o.name||"")+'</td><td>'+FL[o.flug]+'</td><td><b>'+chf(r.tot)+'</b><br><span style="color:var(--mut);font-size:12px">'+chf(r.pp)+' p.P.</span></td><td style="white-space:nowrap">'+(o.url?'<a href="'+esc(o.url)+'" target="_blank" rel="noopener">↗</a> ':'')+'<button class="chip'+(o.fav?" on":"")+'" data-fv="'+o.id+'">⭐</button> <button class="chip'+(o.plan?" on":"")+'" data-pl="'+o.id+'">📅</button></td></tr>'}).join("")+'</table>':''}
 function bindFav(el){el.querySelectorAll("[data-fv]").forEach(b=>b.onclick=()=>{const o=S.offers.find(x=>x.id===b.dataset.fv);o.fav=!o.fav;sv();render()});el.querySelectorAll("[data-pl]").forEach(b=>b.onclick=()=>{const o=S.offers.find(x=>x.id===b.dataset.pl);o.plan=!o.plan;sv();render()})}
 function renderList(){const dt=dates();
  let h='<div class="pg"><h2 class="pgh"><span class="pgname"></span></h2>'+tabsH();
  if(S.tab==="fav"){h+='<div class="card"><b>⭐ Gemerkte Reiseziele</b><div class="seg" style="margin-top:10px">'+(S.favR.length?S.favR.map(r=>'<button class="chip" data-gor="'+esc(r)+'">'+esc(r)+'</button><button class="chip alt" data-unr="'+esc(r)+'" style="padding:2px 7px">✕</button>').join(""):'<span class="note">Noch keine. Öffne bei «Planen» die Regionen-Auswahl und tippe auf ⭐.</span>')+'</div></div><div class="card"><b>⭐ Gemerkte Angebote</b><div style="margin-top:8px;overflow-x:auto">'+(offerRows(S.offers.filter(o=>o.fav))||'<p class="note">Noch keine. Beim Vergleich auf ⭐ tippen.</p>')+'</div></div>'}
  else{const L=S.offers.filter(o=>o.plan);const tot=L.reduce((a,o)=>a+calc(o).tot,0);
   h+='<div class="card"><b>📅 Meine geplante Reise</b><p style="margin:8px 0">'+(dt.st?'📅 '+wd(dt.st)+' → '+wd(dt.en)+' · '+dt.tage+' Tage · ':'')+'👥 '+S.ad+' Erw.'+(+S.ch?' + '+S.ch+' Kinder':'')+(S.ziel?' · 📍 '+esc(S.ziel):'')+'</p><div style="overflow-x:auto">'+(offerRows(L)||'<p class="note">Noch nichts im Plan. Beim Vergleich auf 📅 tippen.</p>')+'</div>'+(L.length?'<div class="big" style="margin-top:10px">Total '+chf(tot)+'</div>':'')+'<div class="seg" style="margin-top:10px"><button class="mkb" id="tics2">📆 In Kalender (.ics)</button></div></div>'}
  root.innerHTML=h+'</div>';document.querySelectorAll(".pgname").forEach(el=>el.textContent=window.seiteName?window.seiteName():"Ferien");
  bindTabs();bindFav(root);
  root.querySelectorAll("[data-gor]").forEach(b=>b.onclick=()=>{S.region=b.dataset.gor;S.ziel=termOf(S.region);S.tab="plan";S.regOpen=true;sv();render()});
  root.querySelectorAll("[data-unr]").forEach(b=>b.onclick=()=>{S.favR=S.favR.filter(x=>x!==b.dataset.unr);sv();render()});
  const ic=document.getElementById("tics2");if(ic)ic.onclick=()=>{const d=dates();if(!d.st||!window.dlIcs)return;dlIcs([{key:"ferien"+d.st+(S.ziel||""),d1:d.st,d2:d.en,t1:null,t2:null,title:"✈️ Ferien"+(S.ziel?" "+S.ziel:""),place:S.ziel||"Ferien",note:summary(),src:[]}],"ferien-"+d.st+".ics")}}
 // ---- Vergleich mit anderen Anbietern / Suchmaschinen ----
 function openCmp(o){const p=prov(o.prov),dt=dates(),mon=dt.st?MON[+dt.st.slice(5,7)-1]+" "+dt.st.slice(0,4):"",r=calc(o);
  const q=(o.name||"")+" "+(S.ziel||"")+" "+mon;const enc=encodeURIComponent;
  const SRC=[["Google","https://www.google.com/search?q="+enc(q+" Preis Angebot")],["Bing","https://www.bing.com/search?q="+enc(q+" Preis Angebot")],["DuckDuckGo","https://duckduckgo.com/?q="+enc(q+" Preis Angebot")],
   ["Migros Ferien","https://www.google.com/search?q="+enc("Migros Ferien "+(S.ziel||o.name||"")+" "+mon)],["Coop / Hotelplan","https://www.google.com/search?q="+enc("Coop Ferien Hotelplan "+(S.ziel||o.name||"")+" "+mon)],
   ["TUI","https://www.google.com/search?q="+enc("site:tui.ch "+(S.ziel||o.name||"")+" "+mon)],["Kuoni","https://www.google.com/search?q="+enc("site:kuoni.ch "+(S.ziel||o.name||"")+" "+mon)],
   ["Booking.com",bookingUrl()],["Trivago","https://www.trivago.ch/de/srl?search="+enc(S.ziel||o.name||"")],["Carreisen Schweiz","https://www.google.com/search?q="+enc("Carreise "+(S.ziel||o.name||"")+" "+mon)]];
  o.cmp=o.cmp||{};
  const draw=()=>{const L=SRC.filter(x=>+o.cmp[x[0]]>0).map(x=>({n:x[0],v:+o.cmp[x[0]]})).concat([{n:"Dein Angebot ("+p.n+")",v:r.tot,me:1}]).sort((a,b)=>a.v-b.v).slice(0,5);
   $("cmptop").innerHTML=L.length>1?'<table><tr><th>#</th><th>Anbieter</th><th>Endpreis</th><th>Unterschied</th></tr>'+L.map((x,i)=>'<tr'+(x.me?' class="best"':'')+'><td>'+(i+1)+'</td><td>'+esc(x.n)+'</td><td><b>'+chf(x.v)+'</b></td><td>'+(x.me?"–":(x.v-r.tot<0?"🟢 ":"🔴 ")+(x.v-r.tot>0?"+":"")+chf(x.v-r.tot))+'</td></tr>').join("")+'</table>':'<p class="note">Trage unten die Preise ein, die du gefunden hast. Hier erscheint dann die Rangliste.</p>'};
  $("dlg").innerHTML='<button class="x" id="dx" aria-label="Schliessen">✕</button><div class="body"><h2>🔎 Vergleich: '+esc(o.name||p.n)+'</h2><p class="desc">Dein Angebot: <b>'+chf(r.tot)+'</b> ('+esc(p.n)+'). Öffne die Suchen, finde ein gleichwertiges Angebot und trage den <b>Endpreis</b> ein – die App zeigt dir die besten Vergleiche.</p><div id="cmptop" style="margin:8px 0"></div><div style="max-height:46vh;overflow:auto">'+SRC.map(x=>'<div style="display:flex;gap:8px;align-items:center;margin:6px 0"><a href="'+esc(x[1])+'" target="_blank" rel="noopener" style="flex:1">'+esc(x[0])+' ↗</a><input data-c="'+esc(x[0])+'" type="number" min="0" placeholder="Preis CHF" value="'+esc(o.cmp[x[0]]||"")+'" style="width:120px;padding:7px;border:1px solid var(--line);border-radius:8px"></div>').join("")+'</div><div class="btns"><button class="sec" id="dc">Schliessen</button></div></div>';
  $("ov").classList.add("on");document.body.style.overflow="hidden";$("dx").onclick=$("dc").onclick=closeDlg;
  $("dlg").querySelectorAll("[data-c]").forEach(i=>i.oninput=()=>{o.cmp[i.dataset.c]=i.value;sv();draw()});draw()}
 // ---- Reiseprogramme der Carreise-Anbieter (ausgelesen am 26.12.2026) ----
 function provBar(cnt,PF,dt){const mon=dt.st?MON[+dt.st.slice(5,7)-1]+" "+dt.st.slice(0,4):"";
  let h='<div class="seg" style="margin-top:10px"><button class="chip'+(PF?"":" on")+'" data-pf="">Alle Anbieter</button>'+PROV.filter(p=>p.id!=="eigen"&&p.id!=="booking").map(p=>'<button class="chip'+(PF===p.id?" on":"")+'" data-pf="'+p.id+'">'+p.ico+' '+esc(p.n)+(cnt[p.id]?' <small>('+cnt[p.id]+')</small>':'')+'</button>').join("")+'</div>';
  const p=PF&&prov(PF);if(p&&!cnt[PF]){const dom=p.u.replace(/^https?:\/\/(www\.)?/,"").replace(/\/.*$/,""),z=S.ziel||"";
   h+='<div style="margin:10px 0;padding:10px;border-radius:12px;background:var(--bg)"><b>'+esc(p.n)+'</b> – Produkte direkt beim Anbieter ansehen:<div class="seg" style="margin-top:8px"><a class="mkb" style="text-decoration:none;margin:0" href="'+esc(p.u)+'" target="_blank" rel="noopener">🌐 Webseite öffnen ↗</a><a class="mkb" style="text-decoration:none;margin:0" href="https://www.google.com/search?q='+encodeURIComponent("site:"+dom+" "+z+" "+mon)+'" target="_blank" rel="noopener">🔎 Angebote '+(z?"«"+esc(z)+"» ":"")+(mon?"im "+mon+" ":"")+'↗</a></div><p class="note" style="margin:8px 0 0">Von diesem Anbieter liest die App keine Reiseliste aus. Die Angebote findest du auf seiner Seite.</p></div>'}
  return h}
 function progHtml(){const R=window.REISEN||[];if(!R.length)return"";const TOL=S.tol==null?1:+S.tol;const dt=dates(),nz=t=>String(t).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(),zp=(S.ziel||"").split(","),ort=nz(zp[0]||"").trim(),land=nz(zp.slice(1).join(",")).trim(),z=nz(S.ziel||"").split(/[\s,]+/).filter(x=>x.length>3);
  const PF=S.pf||"";let L=R.filter(r=>{const W=S.win;if(W){if(r.von<W.st||r.bis>W.en)return false}else if(dt.st&&!S.startOffen&&!(r.von<=addD(dt.en,7*TOL)&&r.bis>=addD(dt.st,-7*TOL)))return false;if(S.tageOffen){if(+S.tmin&&r.tage<+S.tmin)return false;if(+S.tmax&&r.tage>+S.tmax)return false}return true});const cnt={};L.forEach(r=>cnt[r.anbieter]=(cnt[r.anbieter]||0)+1);if(PF)L=L.filter(r=>r.anbieter===PF);let nl="";if(z.length){const tx=r=>nz(r.titel+" "+(r.ziel||"")),pm=L.filter(r=>ort&&tx(r).includes(ort)),cm=land?L.filter(r=>tx(r).includes(land)):[];
   if(pm.length){L=pm}else if(cm.length){L=cm;nl="Keine Reise nur zu «"+esc(zp[0])+"». Gezeigt werden Reisen nach "+esc(zp.slice(1).join(",").trim())+"."}else{const wm=L.filter(r=>z.some(w=>tx(r).includes(w)));L=wm}}
  const dd=r=>dt.st&&!S.win?Math.round((new Date(r.von+"T12:00")-new Date(dt.st+"T12:00"))/864e5):0;L.sort((a,b)=>(dt.st&&!S.win?Math.abs(dd(a))-Math.abs(dd(b)):0)||(a.von.localeCompare(b.von))||((a.preis||1e9)-(b.preis||1e9)));const n=L.length;L=L.slice(0,60);
  return '<details class="card" id="progdet"'+(S.progOpen?" open":"")+'><summary><b>🚌 Reiseprogramme der Carreise-Anbieter</b> <span style="color:var(--mut);font-size:13px">('+n+' Reisen'+(dt.st?" im gewählten Zeitraum":"")+(z.length?" zu «"+esc(S.ziel)+"»":"")+')</span></summary>'+provBar(cnt,PF,dt)+(nl?'<p class="note" style="margin:8px 0 0">'+nl+'</p>':'')+'<div style="margin-top:8px;overflow-x:auto">'+(L.length?'<table><tr><th>Reise</th><th>Datum</th><th>Preis p.P.</th><th></th></tr>'+L.map((r,i)=>{const p=prov(r.anbieter==="bader"?"bader":r.anbieter);return '<tr><td><b>'+p.ico+' '+esc(p.n)+'</b>'+(dt.st&&!S.win?(dd(r)<-3?' <span class="badge">◀ '+Math.round(-dd(r)/7)+(Math.round(-dd(r)/7)===1?' Woche':' Wochen')+' früher</span>':dd(r)>3?' <span class="badge">'+Math.round(dd(r)/7)+(Math.round(dd(r)/7)===1?' Woche':' Wochen')+' später ▶</span>':' <span class="badge">✔ im Zeitraum</span>'):'')+'<br>'+(r.url?'<a href="'+esc(r.url)+'" target="_blank" rel="noopener">':'')+esc(r.titel)+(r.url?' ↗</a>':'')+(r.ziel?'<br><span style="color:var(--mut);font-size:12px">'+esc(r.ziel)+'</span>':'')+'</td><td style="white-space:nowrap">'+wd(r.von).replace(/^\S+ /,"")+(r.bis!==r.von?'<br>– '+wd(r.bis).replace(/^\S+ /,""):"")+'<br><span style="color:var(--mut);font-size:12px">'+r.tage+' Tage</span></td><td>'+(r.preis?'<b>'+chf(r.preis)+'</b>':"–")+'</td><td><button class="chip" data-prog="'+R.indexOf(r)+'">＋ Angebot</button></td></tr>'}).join("")+'</table>':'<p class="note">Keine Reisen für diesen Zeitraum/dieses Ziel. Zeitraum oder Ziel ändern.</p>')+'</div><p class="note" style="margin:8px 0 0">Quelle: Webseiten der Anbieter, Stand 26.12.2026. Preise und freie Plätze bitte beim Anbieter prüfen.</p></details>'}
 function icsFerien(t){const z=t.replace(/\r?\n[ \t]/g,"").split(/\r?\n/),out=[];let e=null;
  const dd=v=>{const m=v.match(/(\d{4})(\d\d)(\d\d)/);return m?m[1]+"-"+m[2]+"-"+m[3]:""};
  for(const l of z){if(l==="BEGIN:VEVENT"){e={};continue}
   if(l==="END:VEVENT"&&e){if(e.d1){let d2=e.d2?addD(e.d2,-1):e.d1;if(d2<e.d1)d2=e.d1;out.push({n:e.n||"Ferien",d1:e.d1,d2:d2,c:e.c||""})}e=null;continue}
   if(!e)continue;const i=l.indexOf(":");if(i<0)continue;const k=l.slice(0,i).split(";")[0],v=l.slice(i+1).replace(/\\([,;\\])/g,"$1").replace(/\\n/gi," ");
   if(k==="DTSTART")e.d1=dd(v);else if(k==="DTEND")e.d2=dd(v);else if(k==="SUMMARY")e.n=v;else if(k==="CATEGORIES")e.c=v}
  return out.sort((a,b)=>a.d1.localeCompare(b.d1))}
 const short=d=>{const x=new Date(d+"T12:00");return x.getDate()+"."+(x.getMonth()+1)+"."};
 const todayS=()=>new Date().toISOString().slice(0,10);
 function winHtml(){const F=(S.ferien||[]).filter(f=>f.d2>=todayS()),w=S.win;
  return '<details class="card" id="windet"'+(S.winOpen?" open":"")+'><summary><b>🌴 Meine Ferien &amp; Zeitfenster</b> <span style="color:var(--mut);font-size:13px">'+(w?'('+short(w.st)+' – '+short(w.en)+')':'(aufklappen)')+'</span></summary>'+
   '<div class="seg" style="margin-top:10px"><label class="mkb" style="cursor:pointer;margin:0">📂 Ferien aus Organizer laden<input id="ferfile" type="file" accept=".ics,text/calendar" hidden></label>'+(F.length?'<button class="chip" id="ferclr">Liste leeren</button>':'')+'</div>'+
   '<p class="note" style="margin:6px 0">Im Organizer: Einstellungen → «Meine Ferien (.ics)» speichern, hier laden. Die Daten bleiben nur auf diesem Gerät.</p>'+
   (F.length?'<div class="seg">'+F.map((f,i)=>'<button class="chip'+(w&&w.st===f.d1&&w.en===f.d2?" on":"")+'" data-fw="'+i+'">'+esc(f.n)+' · '+short(f.d1)+'–'+short(f.d2)+'</button>').join("")+'</div>':'')+
   '<div class="g2" style="margin-top:10px"><div><label>Fenster von</label><input id="wst" type="date" value="'+esc(w?w.st:"")+'"></div><div><label>Fenster bis</label><input id="wen" type="date" value="'+esc(w?w.en:"")+'"></div></div>'+
   '<div class="seg" style="margin-top:10px"><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="stoff"'+(S.startOffen?" checked":"")+'> Starttag offen</label><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="tgoff"'+(S.tageOffen?" checked":"")+'> Anzahl Tage offen</label>'+(w?'<button class="chip" id="wclr">Fenster löschen</button>':'')+'</div>'+
   (S.tageOffen?'<div class="g2" style="margin-top:8px"><div><label>mindestens Tage</label><input id="tmin" type="number" min="1" value="'+esc(S.tmin)+'" placeholder="offen"></div><div><label>höchstens Tage</label><input id="tmax" type="number" min="1" value="'+esc(S.tmax)+'" placeholder="offen"></div></div>':'')+
   '<p class="note" style="margin:8px 0 0">Mit Fenster zeigen die Reiseprogramme alle Reisen, die ganz in diese Zeit passen. «Offen» heisst: ohne feste Startzeit bzw. Dauer, so wird das Angebot nicht eingegrenzt.</p></details>'}
 function bindWin(){const g=id=>document.getElementById(id);
  const ff=g("ferfile");if(ff)ff.onchange=()=>{const f=ff.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{S.ferien=icsFerien(String(r.result));S.winOpen=true;sv();render()};r.readAsText(f)};
  root.querySelectorAll("[data-fw]").forEach(b=>b.onclick=()=>{const f=S.ferien.filter(f=>f.d2>=todayS())[+b.dataset.fw];S.win={st:f.d1,en:f.d2};S.winOpen=true;sv();render()});
  const wc=g("wclr");if(wc)wc.onclick=()=>{S.win=null;sv();render()};const fc=g("ferclr");if(fc)fc.onclick=()=>{S.ferien=[];sv();render()};
  const wr=()=>{const a=g("wst").value,b=g("wen").value;S.win=a&&b&&b>=a?{st:a,en:b}:null;S.winOpen=true;sv();render()};
  g("wst").onchange=wr;g("wen").onchange=wr;
  g("stoff").onchange=e=>{S.startOffen=e.target.checked;S.winOpen=true;sv();render()};g("tgoff").onchange=e=>{S.tageOffen=e.target.checked;S.winOpen=true;sv();render()};
  if(g("tmin")){g("tmin").onchange=e=>{S.tmin=e.target.value;S.winOpen=true;sv();render()};g("tmax").onchange=e=>{S.tmax=e.target.value;S.winOpen=true;sv();render()}}
  const wd2=g("windet");if(wd2)wd2.ontoggle=()=>{S.winOpen=wd2.open;sv()}}
 function regHtml(){const dt=dates(),mon=dt.st?MON[+dt.st.slice(5,7)-1]+" "+dt.st.slice(0,4):"";
  let h='<details class="card" id="regdet"'+(S.regOpen?" open":"")+'><summary><b>🌍 Regionen &amp; Reiseziele wählen</b> <span style="color:var(--mut);font-size:13px">(Europa und weltweit – aufklappen)</span></summary>';
  for(const g in REG)h+='<div style="margin-top:10px"><label>'+(g==="Europa"?"🇪🇺 Europa":"🌐 Weltweit (andere Kontinente)")+'</label><div class="seg">'+REG[g].map(r=>'<button class="chip'+(S.region===r[0]?" on":"")+'" data-r="'+esc(r[0])+'">'+esc(r[0])+'</button>').join("")+'</div></div>';
  if(S.region){const term=termOf(S.region),fav=S.favR.includes(S.region);
   h+='<div style="margin-top:14px;padding:10px;border-radius:12px;background:var(--bg)"><b>'+esc(S.region)+'</b> <button class="chip'+(fav?" on":"")+'" id="rfav">'+(fav?"⭐ gemerkt":"☆ merken")+'</button><div style="color:var(--mut);font-size:13px;margin:4px 0 8px">Möglichkeiten bei den Anbietern'+(mon?" im Zeitraum <b>"+mon+"</b>":" (Reisezeit oben wählen)")+':</div><div class="g2">'+PROV.filter(p=>p.u).map(p=>{const dom=p.u.replace(/^https?:\/\/(www\.)?/,"").replace(/\/.*$/,"");
    const u=p.id==="booking"?"https://www.booking.com/searchresults.de.html?ss="+encodeURIComponent(term)+(dt.st?"&checkin="+dt.st+"&checkout="+dt.en:"")+"&group_adults="+(+S.ad||1)+"&no_rooms="+(+S.rooms||1)+"&group_children="+(+S.ch||0):"https://www.google.com/search?q="+encodeURIComponent("site:"+dom+" "+term+" "+mon);
    return '<a class="mkb" style="text-decoration:none;text-align:center;margin:0" href="'+esc(u)+'" target="_blank" rel="noopener">'+p.ico+' '+esc(p.n)+' ↗</a>'}).join("")+'</div><p class="note" style="margin:8px 0 0">Booking öffnet die Suche mit deinen Daten. Bei den anderen Anbietern zeigt die Suche deren Reisen zu diesem Ziel und Zeitraum. Aktuelle Preise findest du dort.</p></div>'}
  return h+'</details>'}
 function render(){
  if(S.tab!=="plan")return renderList();
  const dt=dates(),kw=dt.st?kwOf(dt.st):null;
  root.innerHTML='<div class="pg"><h2 class="pgh"><span class="pgname"></span></h2>'+tabsH()+
  '<div class="card"><b>1 · Reise</b><div class="g2" style="margin-top:10px"><div style="grid-column:1/-1"><label>Reiseziel</label><div style="position:relative"><input id="tz" type="text" autocomplete="off" placeholder="z.B. Rimini, Paris, Mallorca" value="'+esc(S.ziel)+'"><div id="tzs" style="display:none;position:absolute;left:0;right:0;top:100%;z-index:20;background:var(--card);border:1px solid var(--line);border-radius:12px;box-shadow:0 8px 24px #0003;max-height:300px;overflow:auto"></div></div><div id="tzh" class="note" style="margin-top:4px">Tippe einen Ort ein (auch ungenau). Die Vorschläge zeigen das Land dazu.</div></div>'+
  '<div style="grid-column:1/-1;display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;padding:10px;border-radius:12px;background:var(--bg)"><div style="width:130px"><label>📅 Kalenderwoche</label><input id="tkw0" type="number" min="1" max="53" value="'+esc(S.kw||(dt.st?kwOf(dt.st)[0]:""))+'" placeholder="z.B. 28"></div><div style="width:100px"><label>Jahr</label><input id="tjy0" type="number" value="'+esc(S.jahr)+'"></div><div style="width:190px"><label>Angebote auch ± Wochen</label><select id="ttol">'+[0,1,2,3].map(n=>'<option value="'+n+'"'+((S.tol==null?1:+S.tol)===n?" selected":"")+'>'+(n?"± "+n+(n===1?" Woche":" Wochen"):"genau diese Woche")+'</option>').join("")+'</select></div></div>'+
  '<div style="grid-column:1/-1"><label>Oder Reisezeit anders wählen</label><div class="seg">'+[["kw","Kalenderwoche"],["sasa","Sa – Sa"],["soso","So – So"],["frei","Frei wählen"]].map(m=>'<button class="chip'+(S.mode===m[0]?" on":"")+'" data-m="'+m[0]+'">'+m[1]+'</button>').join("")+'</div></div>'+
  (S.mode==="kw"?'':
   '<div><label>'+(S.mode==="frei"?"Abreise (Hinreise)":S.mode==="sasa"?"Start (Samstag)":"Start (Sonntag)")+'</label><input id="tst" type="date" value="'+esc(dt.st||S.start)+'"></div>')+
  (S.mode==="frei"?'<div><label>Rückreise</label><input id="ten" type="date" value="'+esc(dt.en||"")+'"></div>':'<div><label>Anzahl Tage</label><input id="tt" type="number" min="1" max="60" value="'+esc(S.tage)+'"></div>')+
  '<div><label>Erwachsene</label><input id="tad" type="number" min="1" max="20" value="'+esc(S.ad)+'"></div><div><label>Kinder</label><input id="tch" type="number" min="0" max="10" value="'+esc(S.ch)+'"></div><div><label>Zimmer</label><input id="tro" type="number" min="1" max="10" value="'+esc(S.rooms)+'"></div></div>'+
  (+S.ch>0?'<div class="seg" style="margin-top:8px">'+Array.from({length:+S.ch},(_,i)=>'<div style="width:110px"><label>Alter Kind '+(i+1)+'</label><input class="tage" data-i="'+i+'" type="number" min="0" max="17" value="'+esc((S.ages||[])[i]||"")+'"></div>').join("")+'</div>':"")+
  '<div id="tsum" style="margin-top:12px;padding:10px;border-radius:12px;background:var(--bg)">'+(dt.st?'📅 <b>'+wd(dt.st)+'</b> → <b>'+wd(dt.en)+'</b> · '+dt.tage+' Tage / '+dt.n+' Nächte'+(kw?' · KW '+kw[0]:""):'Bitte Reisezeit wählen.')+' · 👥 '+S.ad+' Erw.'+(+S.ch?' + '+S.ch+' Kinder':'')+' · 🛏 '+S.rooms+' Zimmer</div>'+
  '<div class="seg" style="margin-top:10px"><button class="mkb" id="tcopy">📋 Reisedaten kopieren</button><button class="mkb" id="tics">📆 In Kalender (.ics)</button></div></div>'+
  winHtml()+regHtml()+progHtml()+
  '<div class="card"><b>2 · Anbieter</b> <span style="color:var(--mut);font-size:13px">– öffnen und mit denselben Daten suchen</span><div class="g2" style="margin-top:10px">'+PROV.filter(p=>p.u).map(p=>'<div class="prov" style="background:linear-gradient(135deg,'+p.c[0]+','+p.c[1]+')"><b>'+p.ico+' '+esc(p.n)+'</b><span class="badge">'+esc(p.typ)+'</span>'+(p.sitz?'<span class="badge">📍 '+esc(p.sitz)+'</span>':"")+'<span class="badge">'+esc(p.fl)+'</span><a href="'+(p.id==="booking"?esc(bookingUrl()):p.u)+'" target="_blank" rel="noopener" '+(p.id!=="booking"?'class="cp"':'')+'>'+(p.id==="booking"?"Mit meinen Daten suchen ↗":"Seite öffnen ↗")+'</a></div>').join("")+'</div><p class="note" style="margin:8px 0 0">Bei Booking werden Ziel, Daten und Personen direkt übernommen. Bei den anderen Anbietern kopiert ein Klick die Reisedaten, damit du sie dort einfügen kannst.</p></div>'+
  '<div class="card"><b>3 · Angebot erfassen &amp; Endpreis berechnen</b><div class="seg" style="margin:10px 0">'+PROV.map(p=>'<button class="chip'+(S.cur.prov===p.id?" on":"")+'" data-p="'+p.id+'">'+p.ico+' '+esc(p.n)+'</button>').join("")+'</div>'+
  (S.cur.prov?'<div class="g2" id="tform">'+offerFields(S.cur)+'</div><div id="tprev" style="margin-top:12px"></div><div class="seg" style="margin-top:10px"><button class="primary" id="tsave">'+(S.cur.id?"Änderung speichern":"Angebot speichern")+'</button>'+(S.cur.id?'<button class="mkb" id="tnew">Neues Angebot</button>':'')+'</div>':'<p class="note">Wähle oben einen Anbieter. Die Eingabefelder passen sich an: Booking rechnet pro Zimmer und Nacht, Hotelplan und Carreisen pro Person.</p>')+'</div>'+
  '<div class="card"><b>4 · Vergleich</b><div id="toff" style="margin-top:8px;overflow-x:auto"></div></div>'+
  '<p class="note">Preise gibst du selbst ein (aus dem Angebot des Anbieters). Der Endpreis rechnet Grundpreis, Flug, Transfer, Versicherung, Kurtaxe und Rabatt zusammen. Alle Angaben bleiben auf diesem Gerät.</p></div>';
  document.querySelectorAll(".pgname").forEach(el=>el.textContent=window.seiteName?window.seiteName():"Ferien");
  bind();upd();bindTabs();bindWin();
  root.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{S.region=b.dataset.r;S.ziel=termOf(S.region);S.regOpen=true;sv();render()});
  const rf=document.getElementById("rfav");if(rf)rf.onclick=()=>{S.favR=S.favR.includes(S.region)?S.favR.filter(x=>x!==S.region):S.favR.concat(S.region);sv();render()};
  bindProg();
  const pd=document.getElementById("progdet");if(pd)pd.ontoggle=()=>{S.progOpen=pd.open;sv()};
  const rd=document.getElementById("regdet");if(rd)rd.ontoggle=()=>{S.regOpen=rd.open;sv()};
 }
 function bindProg(){
  root.querySelectorAll("[data-pf]").forEach(b=>b.onclick=()=>{S.pf=b.dataset.pf;S.progOpen=true;sv();render()});
  root.querySelectorAll("[data-prog]").forEach(b=>b.onclick=()=>{const r=(window.REISEN||[])[+b.dataset.prog];if(!r)return;S.cur={prov:r.anbieter,mod:"pp",flug:r.flug?"inkl":"nein",name:r.titel+" ("+wd(r.von).replace(/^\S+ /,"")+", "+r.tage+" Tage)",pa:r.preis||"",url:r.url||"",note:"Kinderpreis prüfen"};if(r.von&&S.mode!=="frei"){}sv();render();document.getElementById("tform").scrollIntoView({behavior:"smooth",block:"center"})});
  const pd=document.getElementById("progdet");if(pd)pd.ontoggle=()=>{S.progOpen=pd.open;sv()}}
 function upd(){
  {const pd=document.getElementById("progdet");if(pd){const was=pd.open;pd.outerHTML=progHtml();const n=document.getElementById("progdet");if(n&&was)n.open=true;bindProg()}}
  const dt=dates(),kw=dt.st?kwOf(dt.st):null,el=document.getElementById("tsum");
  if(el)el.innerHTML=(dt.st?'📅 <b>'+wd(dt.st)+'</b> → <b>'+wd(dt.en)+'</b> · '+dt.tage+' Tage / '+dt.n+' Nächte'+(kw?' · KW '+kw[0]:""):'Bitte Reisezeit wählen.')+' · 👥 '+S.ad+' Erw.'+(+S.ch?' + '+S.ch+' Kinder':'')+' · 🛏 '+S.rooms+' Zimmer';
  const pv=document.getElementById("tprev");if(pv&&S.cur.prov){const r=calc(S.cur),p=prov(S.cur.prov);pv.innerHTML='<div style="padding:12px;border-radius:12px;background:var(--bg)"><div>Grundpreis '+chf(r.base)+(r.fl?' · Flug '+chf(r.fl):'')+(r.ex?' · Nebenkosten '+chf(r.ex):'')+'</div><div class="big">Endpreis '+chf(r.tot)+'</div><div style="color:var(--mut)">'+chf(r.pp)+' pro Person · '+chf(r.pt)+' pro Tag · '+FL[S.cur.flug]+'</div></div>'}
  const to=document.getElementById("toff");if(to){const L=S.offers.map(o=>Object.assign({o},{r:calc(o)})).sort((a,b)=>a.r.tot-b.r.tot);
   to.innerHTML=L.length?'<table><tr><th>Angebot</th><th>Flug</th><th>Endpreis</th><th>pro Pers.</th><th>pro Tag</th><th></th></tr>'+L.map((x,i)=>{const o=x.o,p=prov(o.prov);return '<tr class="'+(i===0&&L.length>1?"best":"")+'"><td><b>'+p.ico+' '+esc(p.n)+'</b><br>'+esc(o.name||"")+(o.note?'<br><span style="color:var(--mut);font-size:12px">'+esc(o.note)+'</span>':"")+'</td><td>'+FL[o.flug]+'</td><td><b>'+chf(x.r.tot)+'</b>'+(i===0&&L.length>1?' 🏆':'')+'</td><td>'+chf(x.r.pp)+'</td><td>'+chf(x.r.pt)+'</td><td style="white-space:nowrap">'+(o.url?'<a href="'+esc(o.url)+'" target="_blank" rel="noopener">↗</a> ':'')+'<button class="chip'+(o.fav?" on":"")+'" data-fv="'+o.id+'" title="Merken">⭐</button> <button class="chip'+(o.plan?" on":"")+'" data-pl="'+o.id+'" title="In Mein Plan">📅</button> <button class="chip" data-cmp="'+o.id+'" title="Mit anderen Anbietern vergleichen">🔎 Vergleich</button> <button class="chip" data-e="'+o.id+'">✎</button> <button class="chip" data-x="'+o.id+'">✕</button></td></tr>'}).join("")+'</table>':'<p class="note">Noch kein Angebot. Erfasse oben ein Angebot, dann erscheint hier der Vergleich – das günstigste ist markiert.</p>';
   to.querySelectorAll("[data-e]").forEach(b=>b.onclick=()=>{S.cur=JSON.parse(JSON.stringify(S.offers.find(o=>o.id===b.dataset.e)));sv();render();document.getElementById("tform").scrollIntoView({behavior:"smooth",block:"center"})});
   bindFav(to);to.querySelectorAll("[data-cmp]").forEach(b=>b.onclick=()=>openCmp(S.offers.find(o=>o.id===b.dataset.cmp)));
   to.querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>{S.offers=S.offers.filter(o=>o.id!==b.dataset.x);sv();upd()})}
 }
 function bind(){
  const g=id=>document.getElementById(id);
  const on=(id,fn)=>{const e=g(id);if(e)e.oninput=e.onchange=fn};
  (function(){const inp=document.getElementById("tz"),box=document.getElementById("tzs");if(!inp)return;let tm=0,seq=0;
   const norm=t=>t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
   const hide=()=>{box.style.display="none"};
   const pick=v=>{S.ziel=v;inp.value=v;S.progOpen=true;sv();hide();render()};
   const draw=L=>{if(!L.length){box.innerHTML='<div style="padding:10px;color:var(--mut);font-size:13px">Nichts gefunden. Du kannst den Namen trotzdem so verwenden.</div>';box.style.display="block";return}
    box.innerHTML=L.map((x,i)=>'<div data-pk="'+i+'" style="padding:9px 12px;cursor:pointer;border-bottom:1px solid var(--line)"><b>'+esc(x.n)+'</b> <span style="color:var(--mut);font-size:13px">'+esc(x.sub)+'</span></div>').join("");box.style.display="block";
    box.querySelectorAll("[data-pk]").forEach(d=>d.onmousedown=e=>{e.preventDefault();pick(L[+d.dataset.pk].val)})};
   const lev=(a,b)=>{const m=a.length,n=b.length,d=Array.from({length:m+1},(_,i)=>[i].concat(Array(n).fill(0)));for(let j=0;j<=n;j++)d[0][j]=j;for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n]};
   const near=q=>{const n=norm(q).replace(/k/g,"c"),o=[];DEST.forEach(([nm,land])=>{const t=norm(nm).replace(/k/g,"c");let sc=9;if(t.startsWith(n))sc=0;else if(t.includes(n))sc=1;else{const dd=lev(n,t.slice(0,Math.max(n.length,3)));const d2=lev(n,t);const mx=Math.max(1,Math.floor(n.length/4));if(Math.min(dd,d2)<=mx)sc=2+Math.min(dd,d2)}if(sc<9)o.push([sc,{n:nm,sub:land,val:nm+", "+land}])});return o.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).slice(0,5)};
   const regs=q=>{const n=norm(q),o=[];for(const g in REG)REG[g].forEach(r=>{if(norm(r[0]).includes(n)||norm(r[1]).includes(n))o.push({n:r[0],sub:"Region",val:r[1]})});return o.slice(0,3)};
   const look=async q=>{const my=++seq;let res=[];
    try{for(const lang of["de"]){const r=await fetch("https://geocoding-api.open-meteo.com/v1/search?name="+encodeURIComponent(q)+"&count=8&language="+lang+"&format=json");const j=await r.json();res=res.concat(j.results||[])}}catch(e){}
    if(my!==seq)return;const seen=new Set(),L=[];
    for(const x of res){const k=x.name+"|"+x.admin1+"|"+x.country;if(seen.has(k))continue;seen.add(k);L.push({n:x.name,sub:[x.admin1,x.country].filter(Boolean).join(", "),val:x.name+(x.country?", "+x.country:"")})}
    const loc=near(q),have=new Set(L.map(x=>norm(x.n)));draw(loc.filter(x=>!have.has(norm(x.n))).concat(L,regs(q)).slice(0,10))};
   inp.addEventListener("input",e=>{S.ziel=e.target.value;sv();const a=root.querySelector('.prov a:not(.cp)');if(a)a.href=bookingUrl();clearTimeout(tm);const q=e.target.value.trim();if(q.length<3){hide();return}tm=setTimeout(()=>look(q),300)});
   inp.addEventListener("blur",()=>setTimeout(hide,150));inp.addEventListener("focus",()=>{if(inp.value.trim().length>=3)look(inp.value.trim())})})();
  {const g0=id=>document.getElementById(id),kwset=()=>{const k=+g0("tkw0").value;if(!k)return;S.kw=k;S.jahr=+g0("tjy0").value||S.jahr;S.mode="kw";S.tage=7;sv();render()};if(g0("tkw0")){g0("tkw0").onchange=kwset;g0("tjy0").onchange=kwset;g0("ttol").onchange=e=>{S.tol=+e.target.value;sv();upd()}}}
  on("tz",e=>{S.ziel=e.target.value;sv();const a=root.querySelector('.prov a:not(.cp)');if(a)a.href=bookingUrl()});
  root.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{const d=dates();if(d.st)S.start=d.st;S.mode=b.dataset.m;if(S.mode==="sasa"||S.mode==="soso")S.tage=8;if(S.mode==="kw"){S.tage=7;if(!S.kw&&d.st)S.kw=kwOf(d.st)[0]}sv();render()});
  on("tkw",e=>{S.kw=e.target.value;sv();upd()});on("tjy",e=>{S.jahr=e.target.value;sv();upd()});
  const st=g("tst");if(st)st.onchange=e=>{S.start=e.target.value;sv();render()};
  on("ten",e=>{S.end=e.target.value;sv();upd()});on("tt",e=>{S.tage=Math.max(1,+e.target.value||1);sv();upd()});
  on("tad",e=>{S.ad=Math.max(1,+e.target.value||1);sv();upd()});on("tro",e=>{S.rooms=Math.max(1,+e.target.value||1);sv();upd()});
  const ch=g("tch");if(ch)ch.onchange=e=>{S.ch=Math.max(0,+e.target.value||0);sv();render()};
  root.querySelectorAll(".tage").forEach(i=>i.oninput=()=>{S.ages=S.ages||[];S.ages[+i.dataset.i]=i.value;sv()});
  root.querySelectorAll(".cp").forEach(a=>a.addEventListener("click",()=>{const t=summary();try{navigator.clipboard.writeText(t)}catch(e){}}));
  g("tcopy").onclick=async()=>{const t=summary()+(S.ziel?"":"");let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){}g("tcopy").textContent=ok?"✔ Kopiert":t};
  g("tics").onclick=()=>{const d=dates();if(!d.st||!window.dlIcs)return;dlIcs([{key:"ferien"+d.st+(S.ziel||""),d1:d.st,d2:d.en,t1:null,t2:null,title:"✈️ Ferien"+(S.ziel?" "+S.ziel:""),place:S.ziel||"Ferien",note:summary(),src:[]}],"ferien-"+d.st+".ics")};
  root.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{S.cur=newCur(b.dataset.p);sv();render()});
  const f=g("tform");if(f){f.querySelectorAll("[data-f]").forEach(i=>{i.oninput=i.onchange=()=>{S.cur[i.dataset.f]=i.value;sv();if(i.dataset.f==="flug")render();else upd()}})}
  const sb=g("tsave");if(sb)sb.onclick=()=>{const c=JSON.parse(JSON.stringify(S.cur));if(!c.id){c.id="o"+Date.now();S.offers.push(c)}else{S.offers=S.offers.map(o=>o.id===c.id?c:o)}S.cur={};sv();render()};
  const nb=g("tnew");if(nb)nb.onclick=()=>{S.cur=newCur(S.cur.prov);sv();render()};
 }
 window.addEventListener("seite",e=>{if(e.detail==="ferien")render()});
 if(!root.hidden)render();
})();
