// Bereiche auf der Startseite: «Infos & News» (Kurzmeldungen aus SRF, Blick, NZZ, Google News je Ort) und «Filme & TV» (Zugänge).
// Nur Titel, Kurztext, Bild und Link – ohne Werbung. «Mehr» öffnet die Seite des Mediums. Keine Passwörter in der App.
(function(){
 const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 const ld=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
 const sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
 const PPL=["Beat","Daniela"];
 const KW="events-wangen-news-who",KP="events-wangen-news-prof",KC="events-wangen-news-cache",KL="events-wangen-login";
 const G=q=>"https://news.google.com/rss/search?q="+encodeURIComponent(q)+"&hl=de-CH&gl=CH&ceid=CH:de";
 // Quellen: SRF (direkt lesbar), Blick/NZZ/Google News über rss2json (öffentliche Feed-Adressen)
 const SRC={srf:["SRF","#af001e"],blick:["Blick","#e2001a"],nzz:["NZZ","#222"],gn:["Google News","#1a73e8"]};
 const TOP=[
  ["kurz","📰","Das Wichtigste",{srf:"https://www.srf.ch/news/bnf/rss/1646",blick:"https://www.blick.ch/news/rss.xml",nzz:"https://www.nzz.ch/recent.rss"}],
  ["politik","🏛️","Politik Schweiz",{srf:"https://www.srf.ch/news/bnf/rss/1890",blick:"https://www.blick.ch/politik/rss.xml",nzz:"https://www.nzz.ch/schweiz.rss"}],
  ["welt","🌍","Krieg & Ausland",{srf:"https://www.srf.ch/news/bnf/rss/1922",blick:"https://www.blick.ch/ausland/rss.xml",nzz:"https://www.nzz.ch/international.rss"}],
  ["sport","⚽","Sport",{srf:"https://www.srf.ch/sport/bnf/rss/718",blick:"https://www.blick.ch/sport/rss.xml",nzz:"https://www.nzz.ch/sport.rss"}],
  ["wirtschaft","💼","Wirtschaft",{srf:"https://www.srf.ch/news/bnf/rss/1926",blick:"https://www.blick.ch/wirtschaft/rss.xml",nzz:"https://www.nzz.ch/wirtschaft.rss"}],
  ["gesellschaft","👥","Gesellschaft",{nzz:"https://www.nzz.ch/gesellschaft.rss"}],
  ["wissen","🔬","Wissen",{nzz:"https://www.nzz.ch/wissenschaft.rss"}],
  ["schweiz","🇨🇭","Schweiz allgemein",{blick:"https://www.blick.ch/schweiz/rss.xml",srf:"https://www.srf.ch/news/bnf/rss/1890"}],
  ["wangen","🏠","Wangen an der Aare",{gn:G('"Wangen an der Aare"')}],
  ["derendingen","📍","Derendingen",{gn:G('Derendingen Solothurn')}]];
 const DEFP={topics:["kurz","politik","welt","sport","wangen","derendingen"],src:["srf","blick","nzz","gn"],custom:[]};
 const who=()=>{const w=localStorage.getItem(KW);return PPL.includes(w)?w:(()=>{const m=(localStorage.getItem("events-wangen-me")||"").toLowerCase();return /dani/.test(m)?"Daniela":"Beat"})()};
 const prof=p=>Object.assign({},DEFP,ld(KP,{})[p]||{});
 const svProf=(p,o)=>{const a=ld(KP,{});a[p]=o;sv(KP,a)};
 const cache=ld(KC,{});let LAST=0;
 const dec=s=>{const t=document.createElement("textarea");t.innerHTML=s;return t.value};
 const clean=s=>dec(String(s||"").replace(/<[^>]*>/g," ")).replace(/\s+/g," ").trim();
 async function feed(url){
  const c=cache[url];if(c&&Date.now()-c.t<20*60000)return c.i;
  let items=[];
  if(!/srf\.ch/.test(url)){const w=Math.max(0,LAST+1000-Date.now());LAST=Date.now()+w;if(w)await new Promise(r=>setTimeout(r,w))}
  try{
   if(/srf\.ch/.test(url)){const r=await fetch(url);const x=new DOMParser().parseFromString(await r.text(),"text/xml");
    items=[...x.querySelectorAll("item")].slice(0,12).map(i=>{const g=t=>{const e=i.getElementsByTagName(t)[0];return e?e.textContent:""};const en=i.querySelector("enclosure"),mc=i.getElementsByTagName("media:content")[0]||i.getElementsByTagName("media:thumbnail")[0];
     const d=g("description");const im=(en&&/image/.test(en.getAttribute("type")||"image")&&en.getAttribute("url"))||(mc&&mc.getAttribute("url"))||((/<img[^>]+src="([^"]+)"/.exec(d)||[])[1])||"";
     return{t:clean(g("title")),d:clean(d).slice(0,170),l:g("link"),im,ts:Date.parse(g("pubDate"))||0}})}
   else{const r=await fetch("https://api.rss2json.com/v1/api.json?rss_url="+encodeURIComponent(url));const j=await r.json();if(j.status!=="ok")throw 0;
    items=j.items.slice(0,12).map(i=>({t:clean(i.title),d:clean(i.description||i.content).slice(0,170),l:i.link,im:i.thumbnail||(i.enclosure&&i.enclosure.link&&/image|jpe?g|png|webp/i.test((i.enclosure.type||"")+i.enclosure.link)?i.enclosure.link:"")||"",ts:Date.parse((i.pubDate||"").replace(" ","T")+"Z")||0}))}
  }catch(e){return c?c.i:[]}
  cache[url]={t:Date.now(),i:items};sv(KC,cache);return items}
 const ago=ts=>{if(!ts)return"";const m=Math.round((Date.now()-ts)/60000);return m<2?"eben":m<60?"vor "+m+" Min.":m<1440?"vor "+Math.round(m/60)+" Std.":new Date(ts).toLocaleDateString("de-CH",{day:"numeric",month:"short"})};
 // ----- Anmelde-Links je Person (Facebook, LinkedIn, Streaming) – nur Adressen, keine Passwörter -----
 const SITES={fb:["Facebook","#1877f2","f","https://www.facebook.com/login/"],li:["LinkedIn","#0a66c2","in","https://www.linkedin.com/login"],nf:["Netflix","#e50914","N","https://www.netflix.com/login"],yt:["YouTube","#ff0000","▶","https://www.youtube.com/"],zt:["Zattoo","#f58220","Z","https://zattoo.com/ch/login"],pv:["Prime Video","#00a8e1","P","https://www.primevideo.com/"],gt:["Google TV","#34a853","G","https://tv.google.com/"],ej:["easyJet-Konto","#ff6600","e","https://www.easyjet.com/de/"],sw:["SWISS-Konto","#d52b1e","S","https://www.swiss.com/ch/de"]};
 const lk=()=>ld(KL,{});
 function pop(btn,id){document.querySelectorAll(".hpop").forEach(p=>p.remove());const x=SITES[id],o=lk(),m=document.createElement("div");m.className="hpop";
  m.innerHTML='<b>'+x[0]+'</b>'+PPL.map(p=>{const k=id+"|"+p,u=o[k]||x[3];return '<div class="pr"><b>'+p+'</b><a class="chip on" target="_blank" rel="noopener" href="'+esc(u)+'" data-k="'+k+'">Öffnen ↗</a><button type="button" class="chip" data-e="'+k+'" title="Eigenen Link festlegen">✏️</button></div>'}).join("")+'<small>Jede Person hat ihren eigenen Link. Passwörter speichert die App nicht: Im Browser «Passwort speichern» und auf der Seite «Angemeldet bleiben» wählen, dann bleibt ihr meist angemeldet.</small>';
  const r=btn.getBoundingClientRect();m.style.top=(r.bottom+6)+"px";m.style.left=Math.max(8,Math.min(r.left,innerWidth-270))+"px";document.body.appendChild(m);
  m.querySelectorAll("[data-e]").forEach(e=>e.onclick=()=>{const k=e.dataset.e,q=lk(),v=prompt("Eigener Link für "+k.split("|")[1]+" bei "+x[0]+" (leer = Standard):",q[k]||x[3]);if(v===null)return;if(v.trim()&&/^https:\/\//.test(v.trim()))q[k]=v.trim();else delete q[k];sv(KL,q);m.remove();pop(btn,id)});
  m.addEventListener("click",e=>e.stopPropagation());setTimeout(()=>document.addEventListener("click",function f(){m.remove();document.removeEventListener("click",f)}),0)}
 const badge=id=>{const x=SITES[id];return '<button type="button" class="chip hsb" data-lg="'+id+'" title="'+x[0]+'"><i style="background:'+x[1]+'">'+x[2]+'</i><span>'+x[0]+'</span></button>'};
 // ----- Modul «Infos & News» -----
 function newsHtml(){return '<h2 class="pgh">📰 Infos &amp; News</h2><div class="seg nws-top"><b style="align-self:center;font-size:13px">Konten:</b>'+badge("fb")+badge("li")+'</div>'+
  '<div class="seg nws-who"></div><div class="seg nws-topics"></div><div class="nws-list"><div class="ss">Meldungen werden geladen …</div></div><div class="ss" style="margin-top:8px">Nur Kurzmeldungen aus SRF, Blick, NZZ und Google News – ohne Werbung. «Mehr» öffnet die Seite des Mediums (dort kann Werbung erscheinen).</div><div class="seg" style="margin-top:6px"><a class="chip" target="_blank" rel="noopener" style="text-decoration:none" href="https://www.srf.ch/play/tv/sendung/tagesschau">🎬 SRF Tagesschau (Video) ↗</a><a class="chip" target="_blank" rel="noopener" style="text-decoration:none" href="https://www.srf.ch/news">SRF ↗</a><a class="chip" target="_blank" rel="noopener" style="text-decoration:none" href="https://www.blick.ch">Blick ↗</a><a class="chip" target="_blank" rel="noopener" style="text-decoration:none" href="https://www.nzz.ch">NZZ ↗</a></div>'}
 async function mountNews(el){
  if(!el)return;const P=who(),pr=prof(P),tok=Math.random();el._tok=tok;
  const all=TOP.concat(pr.custom.map(c=>[c.id,"🔎",c.t,{gn:G(c.q)}]));
  const who_=el.querySelector(".nws-who"),tp=el.querySelector(".nws-topics"),ls=el.querySelector(".nws-list");
  who_.innerHTML='<span style="align-self:center;font-size:12px;opacity:.7">Auswahl für</span>'+PPL.map(p=>'<button type="button" class="chip'+(p===P?" on":"")+'" data-w="'+p+'">'+p+'</button>').join("")+'<span style="flex:1"></span><button type="button" class="chip" data-q="src">📡 Quellen</button><button type="button" class="chip" data-q="add">＋ Eigenes Thema</button>';
  tp.innerHTML=all.map(t=>'<button type="button" class="chip'+(pr.topics.includes(t[0])?" on":"")+'" data-t="'+t[0]+'">'+t[1]+' '+esc(t[2])+'</button>').join("");
  el.querySelectorAll("[data-lg]").forEach(b=>b.onclick=e=>{e.stopPropagation();pop(b,b.dataset.lg)});
  who_.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{localStorage.setItem(KW,b.dataset.w);mountNews(el)});
  tp.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{const i=pr.topics.indexOf(b.dataset.t);i<0?pr.topics.push(b.dataset.t):pr.topics.splice(i,1);svProf(P,pr);mountNews(el)});
  who_.querySelector('[data-q="src"]').onclick=()=>{const s=prompt("Quellen für "+P+" (Komma): srf, blick, nzz, gn (Google News)",pr.src.join(", "));if(s===null)return;const a=s.toLowerCase().split(/[,\s]+/).filter(x=>SRC[x]);if(a.length){pr.src=a;svProf(P,pr);mountNews(el)}};
  who_.querySelector('[data-q="add"]').onclick=()=>{const q=prompt("Eigenes Thema oder Ort (Suchbegriff, z. B. «Aare Hochwasser» oder «FC Thun»):");if(!q||!q.trim())return;const id="c"+Date.now();pr.custom.push({id,t:q.trim(),q:q.trim()});pr.topics.push(id);svProf(P,pr);mountNews(el)};
  tp.querySelectorAll("[data-t^=c]").forEach(b=>{b.oncontextmenu=e=>{e.preventDefault();if(confirm("Thema «"+b.textContent.trim()+"» löschen?")){pr.custom=pr.custom.filter(c=>c.id!==b.dataset.t);pr.topics=pr.topics.filter(x=>x!==b.dataset.t);svProf(P,pr);mountNews(el)}}});
  const sel=all.filter(t=>pr.topics.includes(t[0]));
  if(!sel.length){ls.innerHTML='<div class="ss">Wähle oben Themen aus.</div>';return}
  const jobs=[];sel.forEach(t=>pr.src.forEach(s=>{if(t[3][s])jobs.push([t,s,t[3][s]])}));
  ls.innerHTML='<div class="ss">Meldungen werden geladen …</div>';
  const res=[];for(const j of jobs){const it=await feed(j[2]);if(el._tok!==tok)return;it.slice(0,sel.length>3?3:5).forEach(i=>res.push(Object.assign({},i,{s:j[1],tp:j[0]})))}
  const seen=new Set(),out=res.filter(i=>{const k=i.t.toLowerCase().slice(0,50);if(!i.t||seen.has(k))return false;seen.add(k);return true}).sort((a,b)=>b.ts-a.ts).slice(0,24);
  ls.innerHTML=out.length?out.map(i=>'<a class="nws" target="_blank" rel="noopener" href="'+esc(i.l)+'">'+(i.im?'<img loading="lazy" referrerpolicy="no-referrer" alt="" src="'+esc(i.im)+'" onerror="this.remove()">':'')+'<div><b>'+esc(i.t)+'</b>'+(i.d&&i.d!==i.t?'<span>'+esc(i.d)+(i.d.length>=170?"…":"")+'</span>':'')+'<small><i style="background:'+SRC[i.s][1]+'"></i>'+SRC[i.s][0]+' · '+esc(i.tp[0]==="c"?"":(all.find(t=>t[0]===i.tp)||[])[2]||"")+' · '+ago(i.ts)+' · <u>Mehr ↗</u></small></div></a>').join(""):'<div class="ss">Gerade keine Meldungen erreichbar.</div>'}
 // ----- Modul «Filme & TV» -----
 function streamHtml(){return '<h2 class="pgh">🎬 Filme &amp; TV</h2><div class="seg">'+["nf","yt","zt","pv","gt"].map(badge).join("")+'</div><div class="ss" style="margin-top:8px">Tipp auf ein Symbol: Beat oder Daniela öffnet den eigenen Zugang. Angemeldet bleibt ihr, wenn ihr dort «Angemeldet bleiben» wählt und der Browser das Passwort merkt.</div>'}
 function mountStream(el){if(!el)return;el.querySelectorAll("[data-lg]").forEach(b=>b.onclick=e=>{e.stopPropagation();pop(b,b.dataset.lg)})}
 (()=>{const s=document.createElement("style");s.textContent=".nws{display:flex;gap:10px;padding:8px 0;border-bottom:1px solid var(--line,#d6e4e2);text-decoration:none;color:var(--ink,#123)}.nws img{width:84px;height:84px;object-fit:cover;border-radius:10px;flex:0 0 auto;background:#0001}.nws div{min-width:0}.nws b{display:block;font-size:14px;line-height:1.3}.nws span{display:block;font-size:13px;opacity:.85;margin-top:2px}.nws small{display:block;opacity:.7;font-size:11px;margin-top:4px}.nws small i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:4px}.nws-top,.nws-who,.nws-topics{margin-bottom:8px}.nws-topics .chip{font-size:13px}";document.head.appendChild(s)})();
 window.NewsMod={badge,bind:el=>el&&el.querySelectorAll("[data-lg]").forEach(b=>b.onclick=e=>{e.stopPropagation();pop(b,b.dataset.lg)}),newsHtml,mountNews,streamHtml,mountStream};
})();
