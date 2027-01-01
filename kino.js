// Bereich «Kino»: aktuelle und kommende Filme mit Trailern (TMDB, eigener Gratis-Schlüssel), Festivals, Kinos der Region,
// Schauspieler-Info und ein Lern-/Quizspiel (Bilder und Texte live von Wikipedia)
(function(){
 const root=document.getElementById("pg-kino");if(!root)return;
 const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 const ld=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
 const sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
 const $=id=>root.querySelector("#"+id);
 const KS="events-wangen-kino-state",KK="events-wangen-tmdb",KW="events-wangen-kino-w",KL="events-wangen-kino-learn",KSTAT="events-wangen-kino-stats",KWIKI="events-wangen-kino-wiki",KREG="events-wangen-kino-regions";
 const BASE_REG=["Oftringen","Langenthal","Solothurn","Bern","Olten"];
 let S=Object.assign({tab:"jetzt",region:"Oftringen",genre:0,q:"",sort:"pop",game:{thema:"mix",epoche:"alle",n:10,modus:"quiz"}},ld(KS,{}));
 S.game=Object.assign({thema:"mix",epoche:"alle",n:10,modus:"quiz"},S.game||{});
 const save=()=>sv(KS,S);
 const regions=()=>BASE_REG.concat(ld(KREG,[]));
 const KEY=()=>(localStorage.getItem(KK)||"").trim();
 const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
 const fdate=s=>s?new Date(s+"T12:00").toLocaleDateString("de-CH",{day:"numeric",month:"long",year:"numeric"}):"";
 const fshort=s=>s?new Date(s+"T12:00").toLocaleDateString("de-CH",{day:"numeric",month:"short"}):"";
 // ------------------------------------------------ TMDB
 const TM="https://api.themoviedb.org/3",IMG="https://image.tmdb.org/t/p/";
 const cache={};
 async function tmdb(path,params){
  const k=KEY();if(!k)throw new Error("nokey");
  const p=new URLSearchParams(Object.assign({language:"de-DE"},params||{}));const h={};
  if(k.length>60)h.Authorization="Bearer "+k;else p.set("api_key",k);
  const u=TM+path+"?"+p.toString(),ck=u.replace(/api_key=[^&]*/,"");
  if(cache[ck])return cache[ck];
  const r=await fetch(u,{headers:h});if(r.status===401)throw new Error("badkey");if(!r.ok)throw new Error("http"+r.status);
  const j=await r.json();cache[ck]=j;return j}
 let GEN=null;
 async function genres(){if(GEN)return GEN;try{const j=await tmdb("/genre/movie/list");GEN=j.genres||[]}catch(e){GEN=[]}return GEN}
 async function lists(kind){
  const pages=await Promise.all([1,2].map(p=>tmdb("/movie/"+kind,{region:"CH",page:p}).catch(()=>({results:[]}))));
  const seen=new Set(),out=[];pages.forEach(j=>(j.results||[]).forEach(m=>{if(!seen.has(m.id)){seen.add(m.id);out.push(m)}}));
  return kind==="upcoming"?out.filter(m=>(m.release_date||"")>=today()):out}
 // ------------------------------------------------ Wikipedia (Bilder + Kurztext), zwischengespeichert
 let WC=ld(KWIKI,{});const wpend={};
 function wikiSave(){const ks=Object.keys(WC);if(ks.length>400)ks.slice(0,100).forEach(k=>delete WC[k]);sv(KWIKI,WC)}
 async function wiki(q){
  q=String(q);if(WC[q])return WC[q];if(wpend[q])return wpend[q];
  return wpend[q]=(async()=>{try{
   const u="https://de.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch="+encodeURIComponent(q)+"&gsrlimit=1&prop=pageimages%7Cextracts%7Cinfo&inprop=url&piprop=thumbnail&pithumbsize=400&exintro=1&explaintext=1&exchars=520&format=json&formatversion=2&origin=*";
   const j=await(await fetch(u)).json(),p=j.query&&j.query.pages&&j.query.pages[0];
   const r=p?{t:p.title,img:(p.thumbnail&&!/logo|schriftzug|wordmark/i.test(p.thumbnail.source)?p.thumbnail.source:""),x:(p.extract||"").replace(/\s+/g," ").trim(),u:p.fullurl||""}:{t:"",img:"",x:"",u:""};
   WC[q]=r;wikiSave();return r}catch(e){return{t:"",img:"",x:"",u:""}}finally{delete wpend[q]}})()}
 // ------------------------------------------------ Sammlung
 const FILMS=(window.KFILMS||[]).map((f,i)=>({id:"f"+i,t:f[0],y:f[1],c:f[2]}));
 const ACT={};FILMS.forEach(f=>f.c.forEach(n=>{(ACT[n]=ACT[n]||{id:"a:"+n,n,films:[]}).films.push(f)}));
 const ACTORS=Object.values(ACT);
 const fq=f=>'"'+f.t.replace(/[:–]\s.*$/,"")+'" '+f.y+" Film";
 const aq=a=>a.n+" Schauspieler";
 const EP={alle:["Alle Jahre",0,9999],klassik:["Klassiker bis 1989",0,1989],neunz:["1990–1999",1990,1999],nuller:["2000–2009",2000,2009],neu:["Ab 2010",2010,9999]};
 const inEp=(f,e)=>f.y>=EP[e][1]&&f.y<=EP[e][2];
 // ------------------------------------------------ Grundgerüst
 const TABS=[["jetzt","🎞️ Jetzt im Kino"],["bald","🔜 Bald"],["fest","🏆 Festivals"],["kinos","🏛️ Kinos"],["stars","⭐ Schauspieler"],["spiel","🎓 Lernen & Spiel"]];
 function shell(){
  const wl=ld(KW,[]);
  root.innerHTML='<div class="kn"><div class="kn-hero"><div class="kn-h1"><span>🎬</span> Kino</div><p>Filme, Trailer, Festivals, Schauspieler – und ein Quiz zum Lernen.</p>'
   +'<div class="kn-reg" id="kreg">'+regions().map(r=>'<button class="kc'+(S.region===r?" on":"")+'" data-r="'+esc(r)+'">'+esc(r)+'</button>').join("")+'<button class="kc add" id="kradd">＋ Ort</button></div></div>'
   +'<nav class="kn-tabs" id="ktabs">'+TABS.map(t=>'<button class="kt'+(S.tab===t[0]?" on":"")+'" data-t="'+t[0]+'">'+t[1]+'</button>').join("")+'</nav>'
   +(wl.length?'<div class="kn-wl">🔖 Gemerkte Filme: '+wl.map(m=>'<button class="kc" data-mid="'+m.id+'">'+esc(m.t)+'</button>').join("")+'</div>':'')
   +'<div id="kbody"></div></div><dialog id="kdlg" class="kdlg"></dialog>';
  root.querySelectorAll("#kreg [data-r]").forEach(b=>b.onclick=()=>{S.region=b.dataset.r;save();shell();show()});
  $("kradd").onclick=()=>{const v=(prompt("Weiteren Ort für Kinos hinzufügen (z. B. Aarau, Burgdorf, Zofingen):")||"").trim();if(!v)return;const a=ld(KREG,[]);if(!regions().some(x=>x.toLowerCase()===v.toLowerCase())){a.push(v);sv(KREG,a)}S.region=v;save();shell();show()};
  root.querySelectorAll("#ktabs [data-t]").forEach(b=>b.onclick=()=>{S.tab=b.dataset.t;save();shell();show()});
  root.querySelectorAll("[data-mid]").forEach(b=>b.onclick=()=>openFilm(+b.dataset.mid));
 }
 function show(){({jetzt:()=>listView("now_playing"),bald:()=>listView("upcoming"),fest:festView,kinos:kinoView,stars:starView,spiel:gameView})[S.tab]()}
 const body=()=>$("kbody");
 function keyCard(msg){
  return '<div class="kn-card"><h3>🔑 Einmalige Einrichtung für die Live-Filmliste</h3><p>'+(msg||"Für die aktuelle Schweizer Kinoliste mit Trailern und Besetzung nutzt die App die kostenlose Filmdatenbank <b>TMDB</b>. Du brauchst dafür einen eigenen, gratis Schlüssel:")+'</p><ol class="kn-ol"><li>Kostenloses Konto auf <a href="https://www.themoviedb.org/signup" target="_blank" rel="noopener">themoviedb.org</a> erstellen.</li><li>Dort unter <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noopener">Einstellungen → API</a> einen Schlüssel beantragen (Art: «Persönlich») und den <b>«API Read Access Token»</b> kopieren.</li><li>Hier einfügen:</li></ol><div class="kn-row"><input id="kkey" type="password" placeholder="Schlüssel hier einfügen" value="'+esc(KEY())+'"><button class="kb" id="ksave">Speichern</button></div><p class="kn-mut">Der Schlüssel bleibt nur auf diesem Gerät gespeichert. Ohne Schlüssel funktionieren Festivals, Kinos, Schauspieler-Info und das Lernspiel trotzdem.</p></div>'}
 function bindKey(){const b=$("ksave");if(b)b.onclick=()=>{localStorage.setItem(KK,$("kkey").value.trim());Object.keys(cache).forEach(k=>delete cache[k]);show()}}
 // ------------------------------------------------ Filmlisten
 async function listView(kind){
  const b=body();if(!KEY()){b.innerHTML=keyCard()+regionLinks();bindKey();return}
  b.innerHTML='<div class="kn-load">Filme werden geladen …</div>';
  let L,G;try{[L,G]=await Promise.all([lists(kind),genres()])}catch(e){b.innerHTML=keyCard(e.message==="badkey"?"Der Schlüssel wurde von TMDB nicht akzeptiert. Bitte prüfen und erneut einfügen:":"Die Filmliste konnte gerade nicht geladen werden ("+esc(e.message)+").")+'';bindKey();return}
  const gm={};G.forEach(g=>gm[g.id]=g.name);
  const used=new Set();L.forEach(m=>(m.genre_ids||[]).forEach(i=>used.add(i)));
  const draw=()=>{
   let X=L.filter(m=>(!S.genre||(m.genre_ids||[]).includes(S.genre))&&(!S.q||((m.title||"")+" "+(m.original_title||"")).toLowerCase().includes(S.q.toLowerCase())));
   X.sort((a,b)=>S.sort==="date"?(b.release_date||"").localeCompare(a.release_date||"")||0:S.sort==="dateasc"?(a.release_date||"").localeCompare(b.release_date||""):S.sort==="rate"?(b.vote_average||0)-(a.vote_average||0):(b.popularity||0)-(a.popularity||0));
   $("kgrid").innerHTML=X.length?X.map(m=>posterCard(m,gm,kind)).join(""):'<p class="kn-mut">Keine Filme für diese Auswahl.</p>';
   $("kgrid").querySelectorAll("[data-id]").forEach(c=>c.onclick=()=>openFilm(+c.dataset.id));$("kcount").textContent=X.length+" Filme"};
  b.innerHTML='<div class="kn-card kn-filter"><div class="kn-row"><input id="kq" type="search" placeholder="🔍 Film suchen …" value="'+esc(S.q)+'"><select id="ksort"><option value="pop"'+(S.sort==="pop"?" selected":"")+'>Beliebteste</option><option value="rate"'+(S.sort==="rate"?" selected":"")+'>Beste Bewertung</option><option value="'+(kind==="upcoming"?"dateasc":"date")+'"'+(S.sort==="date"||S.sort==="dateasc"?" selected":"")+'>'+(kind==="upcoming"?"Startdatum (bald zuerst)":"Neueste zuerst")+'</option></select></div>'
   +'<div class="kn-gen"><button class="kc'+(!S.genre?" on":"")+'" data-g="0">Alle</button>'+G.filter(g=>used.has(g.id)).map(g=>'<button class="kc'+(S.genre===g.id?" on":"")+'" data-g="'+g.id+'">'+esc(g.name)+'</button>').join("")+'</div><div class="kn-mut" id="kcount"></div></div><div class="kn-grid" id="kgrid"></div>'
   +'<p class="kn-mut">Liste für die Schweiz (TMDB). Vorstellungszeiten in deiner Region: siehe Tab «Kinos» – aktuell gewählt: <b>'+esc(S.region)+'</b>.</p>';
  $("kq").oninput=e=>{S.q=e.target.value;save();draw()};$("ksort").onchange=e=>{S.sort=e.target.value;save();draw()};
  b.querySelectorAll("[data-g]").forEach(x=>x.onclick=()=>{S.genre=+x.dataset.g;save();b.querySelectorAll("[data-g]").forEach(y=>y.classList.toggle("on",+y.dataset.g===S.genre));draw()});
  draw()}
 function posterCard(m,gm,kind){const neu=(m.release_date||"")>=new Date(Date.now()-14*864e5).toISOString().slice(0,10);
  return '<div class="kp" data-id="'+m.id+'" tabindex="0">'+(m.poster_path?'<img loading="lazy" alt="" src="'+IMG+'w342'+m.poster_path+'">':'<div class="kp-no">🎬</div>')
   +(kind==="upcoming"?'<span class="kp-b">'+esc(fshort(m.release_date))+'</span>':(neu?'<span class="kp-b new">NEU</span>':''))+(m.vote_average?'<span class="kp-r">★ '+m.vote_average.toFixed(1)+'</span>':'')
   +'<div class="kp-t">'+esc(m.title)+'<small>'+esc((m.genre_ids||[]).slice(0,2).map(i=>gm[i]).filter(Boolean).join(" · "))+'</small></div></div>'}
 function regionLinks(){const r=S.region,pre=(window.KCIN||{})[r]||[];
  return '<div class="kn-card"><h3>🏛️ Kinoprogramm '+esc(r)+'</h3>'+cinemaList(r)+'</div>'}
 function cinemaList(r){const pre=(window.KCIN||{})[r]||[],q=encodeURIComponent(r);
  return (pre.length?pre.map(c=>'<div class="kn-cin"><div><b>'+esc(c[0])+'</b><div class="kn-mut">'+esc(c[1])+'</div></div><a class="kb" target="_blank" rel="noopener" href="'+esc(c[2])+'">Programm</a></div>').join(""):'<p class="kn-mut">Für «'+esc(r)+'» ist noch kein Kino hinterlegt. Diese Suchen zeigen das Programm:</p>')
   +'<div class="kn-links"><a class="kc" target="_blank" rel="noopener" href="https://www.cineman.ch/kinoprogramm/'+q+'/">Cineman '+esc(r)+'</a><a class="kc" target="_blank" rel="noopener" href="https://www.movies.ch/de/kinoprogramm/s/'+q+'/">movies.ch '+esc(r)+'</a><a class="kc" target="_blank" rel="noopener" href="https://www.google.com/search?q='+encodeURIComponent("Kinoprogramm "+r)+'">Google: Kinoprogramm</a></div>'}
 // ------------------------------------------------ Film-Infofenster
 const dlg=()=>root.querySelector("#kdlg");
 function openDlg(h){const d=dlg();d.innerHTML='<button class="kx" aria-label="Schliessen">✕</button>'+h;d.querySelector(".kx").onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()};if(!d.open)d.showModal();d.scrollTop=0;return d}
 async function openFilm(id){
  openDlg('<div class="kn-load">Lade Film …</div>');
  let m;try{m=await tmdb("/movie/"+id,{append_to_response:"videos,credits,release_dates",include_video_language:"de,en,null"})}catch(e){openDlg('<div class="kn-load">Film konnte nicht geladen werden.</div>');return}
  if(!(m.videos&&m.videos.results||[]).some(v=>v.site==="YouTube")){try{const en=await tmdb("/movie/"+id+"/videos",{language:"en-US"});m.videos={results:(en.results||[])}}catch(e){}}
  const vids=((m.videos&&m.videos.results)||[]).filter(v=>v.site==="YouTube").sort((a,b)=>((b.type==="Trailer")-(a.type==="Trailer"))||((b.iso_639_1==="de")-(a.iso_639_1==="de")));
  const cast=((m.credits&&m.credits.cast)||[]).slice(0,14),dir=((m.credits&&m.credits.crew)||[]).filter(c=>c.job==="Director").map(c=>c.name);
  const ch=(((m.release_dates||{}).results||[]).find(r=>r.iso_3166_1==="CH")||{}).release_dates;const fsk=ch&&ch.map(x=>x.certification).find(Boolean);
  const wl=ld(KW,[]).some(x=>x.id===id);
  const d=openDlg((m.backdrop_path?'<div class="kd-bd" style="background-image:linear-gradient(0deg,#0b0f1a 5%,#0b0f1a66),url('+IMG+'w780'+m.backdrop_path+')"></div>':'')
   +'<div class="kd-top">'+(m.poster_path?'<img class="kd-po" alt="" src="'+IMG+'w342'+m.poster_path+'">':'')+'<div><h2>'+esc(m.title)+'</h2>'+(m.tagline?'<div class="kn-mut"><i>'+esc(m.tagline)+'</i></div>':'')
   +'<div class="kd-meta">'+[m.release_date?fdate(m.release_date):"",m.runtime?m.runtime+" Min.":"",(m.genres||[]).map(g=>g.name).join(" · "),m.vote_average?"★ "+m.vote_average.toFixed(1):"",fsk?"FSK/Alter "+fsk:""].filter(Boolean).map(x=>'<span>'+esc(x)+'</span>').join("")+'</div>'
   +(dir.length?'<div class="kn-mut">Regie: '+esc(dir.join(", "))+'</div>':'')
   +'<div class="kn-row"><button class="kb'+(wl?" on":"")+'" id="kwl">'+(wl?"🔖 Gemerkt":"🔖 Film merken")+'</button><a class="kb ghost" target="_blank" rel="noopener" href="https://www.themoviedb.org/movie/'+id+'">TMDB</a></div></div></div>'
   +'<div class="kd-sec"><h3>▶️ Trailer</h3>'+(vids.length?'<div class="kd-vid"><iframe id="kvid" title="Trailer" src="https://www.youtube-nocookie.com/embed/'+vids[0].key+'?rel=0" allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>'+(vids.length>1?'<div class="kn-gen">'+vids.slice(0,6).map((v,i)=>'<button class="kc'+(i?"":" on")+'" data-v="'+v.key+'">'+esc(v.type==="Trailer"?"Trailer":v.type)+(v.iso_639_1&&v.iso_639_1!=="en"?" ("+v.iso_639_1.toUpperCase()+")":" (EN)")+'</button>').join("")+'</div>':''):'<p class="kn-mut">Kein Trailer verfügbar. <a target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query='+encodeURIComponent(m.title+" Trailer deutsch")+'">Auf YouTube suchen</a></p>')+'</div>'
   +'<div class="kd-sec"><h3>Handlung</h3><p>'+esc(m.overview||"Keine Beschreibung vorhanden.")+'</p></div>'
   +(cast.length?'<div class="kd-sec"><h3>Besetzung</h3><div class="kd-cast">'+cast.map(c=>'<button class="kd-c" data-p="'+c.id+'">'+(c.profile_path?'<img loading="lazy" alt="" src="'+IMG+'w185'+c.profile_path+'">':'<div class="kp-no">👤</div>')+'<b>'+esc(c.name)+'</b><small>'+esc(c.character||"")+'</small></button>').join("")+'</div></div>':'')
   +'<div class="kd-sec"><h3>🏛️ Wo läuft er? – '+esc(S.region)+'</h3>'+cinemaList(S.region)+'</div>');
  d.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{d.querySelector("#kvid").src="https://www.youtube-nocookie.com/embed/"+b.dataset.v+"?rel=0&autoplay=1";d.querySelectorAll("[data-v]").forEach(x=>x.classList.toggle("on",x===b))});
  d.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>openPerson(+b.dataset.p));
  d.querySelector("#kwl").onclick=()=>{let a=ld(KW,[]);if(a.some(x=>x.id===id))a=a.filter(x=>x.id!==id);else a.push({id,t:m.title,p:m.poster_path||"",d:m.release_date||""});sv(KW,a);shell();show();openFilm(id)}}
 // ------------------------------------------------ Schauspieler-Info
 async function openPerson(id){
  openDlg('<div class="kn-load">Lade …</div>');
  let p;try{p=await tmdb("/person/"+id,{append_to_response:"movie_credits"});if(!p.biography){const en=await tmdb("/person/"+id,{language:"en-US"});p.biography=en.biography||""}}catch(e){openDlg('<div class="kn-load">Konnte nicht geladen werden.</div>');return}
  const known=((p.movie_credits||{}).cast||[]).filter(c=>c.poster_path).sort((a,b)=>(b.popularity||0)-(a.popularity||0)).slice(0,12);
  const d=openDlg('<div class="kd-top">'+(p.profile_path?'<img class="kd-po" alt="" src="'+IMG+'w342'+p.profile_path+'">':'')+'<div><h2>'+esc(p.name)+'</h2><div class="kd-meta">'+[p.birthday?"* "+fdate(p.birthday):"",p.deathday?"† "+fdate(p.deathday):"",p.place_of_birth||""].filter(Boolean).map(x=>'<span>'+esc(x)+'</span>').join("")+'</div></div></div>'
   +'<div class="kd-sec"><h3>Über</h3><p>'+esc((p.biography||"Keine Biografie vorhanden.").slice(0,1400))+((p.biography||"").length>1400?" …":"")+'</p></div>'
   +(known.length?'<div class="kd-sec"><h3>Bekannt aus</h3><div class="kn-grid sm">'+known.map(c=>'<div class="kp" data-id="'+c.id+'"><img loading="lazy" alt="" src="'+IMG+'w185'+c.poster_path+'"><div class="kp-t">'+esc(c.title)+'<small>'+esc((c.release_date||"").slice(0,4))+'</small></div></div>').join("")+'</div></div>':''));
  d.querySelectorAll("[data-id]").forEach(c=>c.onclick=()=>openFilm(+c.dataset.id))}
 // Info ohne TMDB: Wikipedia + unsere Sammlung
 async function openWikiActor(name){
  openDlg('<div class="kn-load">Lade …</div>');const a=ACT[name],w=await wiki(a?aq(a):name+" Schauspieler");
  openDlg('<div class="kd-top">'+(w.img?'<img class="kd-po" alt="" src="'+esc(w.img)+'">':'')+'<div><h2>'+esc(a?a.n:w.t||name)+'</h2>'+(w.u?'<a class="kn-mut" target="_blank" rel="noopener" href="'+esc(w.u)+'">Wikipedia</a>':'')+'</div></div>'
   +'<div class="kd-sec"><h3>Über</h3><p>'+esc(w.x||"Keine Kurzinfo gefunden.")+'</p></div>'
   +(a?'<div class="kd-sec"><h3>Filme aus unserer Sammlung</h3><ul class="kn-ul">'+a.films.sort((x,y)=>x.y-y.y).map(f=>'<li><b>'+esc(f.t)+'</b> ('+f.y+') <span class="kn-mut">mit '+esc(f.c.filter(n=>n!==a.n).slice(0,3).join(", "))+'</span></li>').join("")+'</ul></div>':''))}
 // ------------------------------------------------ Festivals
 function festView(){
  const t=today();body().innerHTML='<div class="kn-fest">'+(window.KFEST||[]).map(f=>{
   const days=Math.round((new Date(f.d1+"T12:00")-new Date(t+"T12:00"))/864e5),run=t>=f.d1&&t<=f.d2,past=t>f.d2;
   return '<div class="kn-card kf"><div class="kf-ico">'+f.ico+'</div><div class="kf-b"><h3>'+esc(f.n)+'</h3><div class="kn-mut">'+esc(f.sub)+'</div>'
    +'<div class="kf-when">📅 '+esc(fdate(f.d1))+' – '+esc(fdate(f.d2))+'</div><div class="kf-when">📍 '+esc(f.ort)+'</div><div class="kn-mut">'+esc(f.wo)+'</div>'
    +'<div class="kf-cd '+(run?"run":"")+'">'+(run?"🎉 läuft gerade!":past?"Dieses Jahr vorbei":days===0?"Heute geht es los!":"Noch "+days+" Tage")+'</div>'
    +'<p>'+esc(f.txt)+'</p>'+(f.pruef?'<p class="kn-warn">⚠️ Das Datum stammt aus einer Festivalagenda und ist noch nicht mit der offiziellen Festivalseite abgeglichen – bitte vor der Planung prüfen.</p>':'')
    +'<div class="kn-row"><a class="kb" target="_blank" rel="noopener" href="'+esc(f.url)+'">Offizielle Seite</a><a class="kb ghost" target="_blank" rel="noopener" href="'+esc(f.tickets)+'">Tickets &amp; Programm</a><a class="kb ghost" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query='+f.lat+','+f.lon+'">Karte</a><a class="kb ghost" target="_blank" rel="noopener" href="https://www.meteoblue.com/de/wetter/woche/'+(window.WX?WX.coord(f.lat,f.lon):"")+'">Wetter</a></div></div></div>'}).join("")+'</div>'
   +'<div class="kn-card"><h3>Weitere Filmfestivals</h3><p class="kn-mut">Tipp: Im Sommer gibt es Openair-Kinos (z. B. Rex Openair Bern). Suche «Openair Kino '+esc(S.region)+'»:</p><a class="kc" target="_blank" rel="noopener" href="https://www.google.com/search?q='+encodeURIComponent("Openair Kino "+S.region)+'">🌙 Openair-Kino suchen</a></div>'}
 function kinoView(){body().innerHTML='<div class="kn-card"><h3>🏛️ Kinos in der Region '+esc(S.region)+'</h3>'+cinemaList(S.region)+'<p class="kn-mut">Wähle oben einen anderen Ort oder füge mit «＋ Ort» weitere hinzu. Vorstellungszeiten stehen jeweils beim Kino.</p></div>'}
 // ------------------------------------------------ Schauspieler
 function starView(){
  const b=body();
  b.innerHTML='<div class="kn-card"><h3>⭐ Schauspieler suchen</h3><div class="kn-row"><input id="sq" type="search" placeholder="Name eingeben, z. B. Tom Hanks"><button class="kb" id="sgo">Suchen</button></div><div id="sres"></div></div>'
   +'<div class="kn-card"><h3>Aus unserer Lernsammlung</h3><div class="kn-mut">Antippen für Foto, Kurzinfo und Filme.</div><div class="kn-gen" id="sall">'+ACTORS.sort((a,b)=>a.n.localeCompare(b.n)).map(a=>'<button class="kc" data-a="'+esc(a.n)+'">'+esc(a.n)+'</button>').join("")+'</div></div>';
  b.querySelectorAll("[data-a]").forEach(x=>x.onclick=()=>openWikiActor(x.dataset.a));
  const go=async()=>{const q=$("sq").value.trim();if(!q)return;const r=$("sres");r.innerHTML='<div class="kn-load">Suche …</div>';
   if(KEY()){try{const j=await tmdb("/search/person",{query:q});const L=(j.results||[]).slice(0,10);r.innerHTML=L.length?'<div class="kn-grid sm">'+L.map(p=>'<div class="kp" data-pid="'+p.id+'">'+(p.profile_path?'<img loading="lazy" alt="" src="'+IMG+'w185'+p.profile_path+'">':'<div class="kp-no">👤</div>')+'<div class="kp-t">'+esc(p.name)+'<small>'+esc((p.known_for||[]).slice(0,2).map(k=>k.title||k.name).join(", "))+'</small></div></div>').join("")+'</div>':'<p class="kn-mut">Nichts gefunden.</p>';r.querySelectorAll("[data-pid]").forEach(c=>c.onclick=()=>openPerson(+c.dataset.pid));return}catch(e){}}
   const w=await wiki(q+" Schauspieler");r.innerHTML=w.t?'<div class="kn-cin"><div style="display:flex;gap:12px;align-items:center">'+(w.img?'<img class="kd-sm" alt="" src="'+esc(w.img)+'">':'')+'<div><b>'+esc(w.t)+'</b><div class="kn-mut">'+esc(w.x.slice(0,180))+' …</div></div></div><button class="kb" id="sopen">Info</button></div>':'<p class="kn-mut">Nichts gefunden.</p>';const o=r.querySelector("#sopen");if(o)o.onclick=()=>openWikiActor(q)};
  $("sgo").onclick=go;$("sq").onkeydown=e=>{if(e.key==="Enter")go()}}
 // ------------------------------------------------ Lernen & Spiel
 function stats(){return Object.assign({played:0,best:0,streak:0,items:{}},ld(KSTAT,{}))}
 function gameView(){
  const g=S.game,st=stats(),learned=ld(KL,{}),tot=FILMS.length+ACTORS.length,ok=Object.values(learned).filter(v=>v>=2).length;
  body().innerHTML='<div class="kn-card kg"><h3>🎓 Lernen &amp; Spiel</h3><p class="kn-mut">Stell ein, was du üben möchtest. Bilder und Kurztexte kommen live von Wikipedia.</p>'
   +'<label>Was möchtest du lernen?</label><div class="kn-gen" id="g-thema">'+[["mix","🎲 Alles gemischt"],["act","🧑‍🎤 Schauspieler erkennen"],["cast","🎬 Wer spielte mit?"],["film","🎞️ Film zum Schauspieler"],["poster","🖼️ Film erkennen"]].map(x=>'<button class="kc'+(g.thema===x[0]?" on":"")+'" data-v="'+x[0]+'">'+x[1]+'</button>').join("")+'</div>'
   +'<label>Zeitraum der Filme</label><div class="kn-gen" id="g-ep">'+Object.keys(EP).map(k=>'<button class="kc'+(g.epoche===k?" on":"")+'" data-v="'+k+'">'+EP[k][0]+'</button>').join("")+'</div>'
   +'<label>Art</label><div class="kn-gen" id="g-mo">'+[["quiz","❓ Quiz mit 4 Antworten"],["karten","🗂️ Lernkarten zum Umdrehen"]].map(x=>'<button class="kc'+(g.modus===x[0]?" on":"")+'" data-v="'+x[0]+'">'+x[1]+'</button>').join("")+'</div>'
   +'<label>Anzahl</label><div class="kn-gen" id="g-n">'+[5,10,15,25].map(n=>'<button class="kc'+(g.n===n?" on":"")+'" data-v="'+n+'">'+n+' Fragen</button>').join("")+'</div>'
   +'<div class="kn-row" style="margin-top:14px"><button class="kb big" id="g-go">▶️ Los geht’s</button></div></div>'
   +'<div class="kn-card"><h3>📈 Dein Stand</h3><div class="kn-stats"><div><b>'+st.played+'</b><small>Spiele</small></div><div><b>'+st.best+'</b><small>Bester Punktestand</small></div><div><b>'+st.streak+'</b><small>Beste Serie</small></div><div><b>'+ok+'/'+tot+'</b><small>Gelernt</small></div></div><div class="kn-bar"><i style="width:'+Math.round(ok/tot*100)+'%"></i></div>'+(ok||st.played?'<button class="link" id="g-reset">Stand zurücksetzen</button>':'')+'</div>';
  [["g-thema","thema"],["g-ep","epoche"],["g-mo","modus"],["g-n","n"]].forEach(([id,k])=>$(id).querySelectorAll("button").forEach(b=>b.onclick=()=>{g[k]=k==="n"?+b.dataset.v:b.dataset.v;save();gameView()}));
  $("g-go").onclick=()=>startGame();const r=$("g-reset");if(r)r.onclick=()=>{if(confirm("Lernstand wirklich löschen?")){localStorage.removeItem(KL);localStorage.removeItem(KSTAT);gameView()}}}
 const rnd=n=>Math.floor(Math.random()*n),shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 function weight(id){const it=stats().items[id]||{ok:0,ko:0},l=ld(KL,{})[id]||0;return Math.max(.2,1+it.ko*1.5-Math.min(l,3)*.3)}
 function pickW(arr,idf){const w=arr.map(x=>weight(idf(x))),s=w.reduce((a,b)=>a+b,0);let r=Math.random()*s;for(let i=0;i<arr.length;i++){r-=w[i];if(r<=0)return arr[i]}return arr[arr.length-1]}
 const pool=()=>{const e=S.game.epoche,F=FILMS.filter(f=>inEp(f,e));const A=ACTORS.filter(a=>a.films.some(f=>inEp(f,e)));return{F,A}};
 // Eine Frage erzeugen
 async function makeQ(type){
  const {F,A}=pool();
  if(type==="act"){const a=pickW(A,x=>x.id),w=await wiki(aq(a));if(!w.img)return null;
   const fs=a.films.filter(f=>inEp(f,S.game.epoche)).sort((x,y)=>y.y-x.y);
   const opts=shuf([a].concat(shuf(A.filter(x=>x!==a)).slice(0,3)));
   return{id:a.id,img:w.img,prompt:"Kennst du diese Person? Wie heisst der Schauspieler bzw. die Schauspielerin?",opts:opts.map(o=>o.n),ans:opts.indexOf(a),exp:a.n+" – bekannt aus: "+fs.slice(0,3).map(f=>f.t+" ("+f.y+")").join(", ")}}
  if(type==="cast"){const f=pickW(F,x=>x.id),c=f.c[rnd(f.c.length)],others=shuf(ACTORS.filter(a=>!f.c.includes(a.n))).slice(0,3);
   const opts=shuf([c].concat(others.map(o=>o.n))),w=await wiki(fq(f));
   return{id:f.id,img:w.img||"",prompt:"Wer spielte in «"+f.t+"» ("+f.y+") mit?",opts,ans:opts.indexOf(c),exp:"«"+f.t+"» mit "+f.c.join(", ")}}
  if(type==="film"){const a=pickW(A,x=>x.id),fs=a.films.filter(f=>inEp(f,S.game.epoche)),f=fs[rnd(fs.length)],wrong=shuf(F.filter(x=>!x.c.includes(a.n))).slice(0,3);
   if(wrong.length<3)return null;const opts=shuf([f].concat(wrong)),w=await wiki(aq(a));
   return{id:a.id,img:w.img||"",prompt:"In welchem Film spielt "+a.n+" mit?",opts:opts.map(o=>o.t+" ("+o.y+")"),ans:opts.indexOf(f),exp:a.n+" spielt in «"+f.t+"» ("+f.y+") mit"+(a.films.length>1?" – ausserdem in: "+a.films.filter(x=>x!==f).slice(0,3).map(x=>x.t).join(", "):"")}}
  if(type==="poster"){const f=pickW(F,x=>x.id),w=await wiki(fq(f));if(!w.img)return null;const opts=shuf([f].concat(shuf(F.filter(x=>x!==f)).slice(0,3)));
   return{id:f.id,img:w.img,poster:true,prompt:"Kennst du diesen Film? Wie heisst er?",opts:opts.map(o=>o.t+" ("+o.y+")"),ans:opts.indexOf(f),exp:"«"+f.t+"» ("+f.y+") mit "+f.c.slice(0,4).join(", ")}}
  return null}
 const TYPES=["act","cast","film","poster"];
 async function nextQ(){const t=S.game.thema,ty=t==="mix"?TYPES:[t];for(let i=0;i<12;i++){const q=await makeQ(ty[rnd(ty.length)]);if(q)return q}return null}
 function startGame(){
  const g=S.game,b=body();
  if(g.modus==="karten")return cards();
  const run={i:0,score:0,streak:0,best:0,wrong:[]};
  const step=async()=>{
   if(run.i>=g.n)return end();
   b.innerHTML='<div class="kn-card"><div class="kn-load">Frage '+(run.i+1)+' von '+g.n+' wird vorbereitet …</div></div>';
   const q=await nextQ();if(!q){b.innerHTML='<div class="kn-card"><p>Für diese Auswahl gibt es zu wenig Fragen.</p><button class="kb" id="gx">Zurück</button></div>';$("gx").onclick=gameView;return}
   b.innerHTML='<div class="kn-card kq"><div class="kq-h"><span>Frage '+(run.i+1)+' / '+g.n+'</span><span>⭐ '+run.score+(run.streak>1?' · 🔥 '+run.streak:'')+'</span></div><div class="kn-bar"><i style="width:'+Math.round(run.i/g.n*100)+'%"></i></div>'
    +(q.img?'<img class="kq-img'+(q.poster?" po":"")+'" alt="" src="'+esc(q.img)+'">':'')+'<h3>'+esc(q.prompt)+'</h3><div class="kq-o">'+q.opts.map((o,i)=>'<button class="ko" data-i="'+i+'">'+esc(o)+'</button>').join("")+'</div><div id="kfb"></div></div>';
   b.querySelectorAll(".ko").forEach(btn=>btn.onclick=()=>{
    const i=+btn.dataset.i,ok=i===q.ans;b.querySelectorAll(".ko").forEach((x,j)=>{x.disabled=true;if(j===q.ans)x.classList.add("right");else if(x===btn)x.classList.add("wrong")});
    const s=stats();const it=s.items[q.id]||(s.items[q.id]={ok:0,ko:0});
    if(ok){run.score+=10+Math.min(run.streak,5)*2;run.streak++;run.best=Math.max(run.best,run.streak);it.ok++;const l=ld(KL,{});l[q.id]=Math.min(3,(l[q.id]||0)+1);sv(KL,l)}else{run.streak=0;it.ko++;run.wrong.push(q);const l=ld(KL,{});l[q.id]=Math.max(0,(l[q.id]||0)-1);sv(KL,l)}
    sv(KSTAT,s);
    $("kfb").innerHTML='<div class="kfb '+(ok?"ok":"ko")+'"><b>'+(ok?"✅ Richtig!":"❌ Leider falsch")+'</b><div>'+esc(q.exp)+'</div><button class="kb" id="knext">'+(run.i+1>=g.n?"Ergebnis":"Weiter ▶")+'</button></div>';
    $("knext").onclick=()=>{run.i++;step()};$("knext").focus()})};
  const end=()=>{const s=stats();s.played++;s.best=Math.max(s.best,run.score);s.streak=Math.max(s.streak,run.best);sv(KSTAT,s);
   const max=g.n*10,pc=Math.round(run.score/max*100);const medal=pc>=90?"🏆":pc>=60?"🥈":pc>=30?"🥉":"🎬";
   b.innerHTML='<div class="kn-card kq" style="text-align:center"><div style="font-size:54px">'+medal+'</div><h3>'+run.score+' Punkte</h3><p>'+(g.n-run.wrong.length)+' von '+g.n+' richtig · längste Serie '+run.best+'</p>'
    +(run.wrong.length?'<div style="text-align:left"><h4>Das üben wir nochmal:</h4><ul class="kn-ul">'+run.wrong.map(q=>'<li>'+esc(q.exp)+'</li>').join("")+'</ul></div>':'<p>Perfekt – keine Fehler! 🎉</p>')+'<div class="kn-row" style="justify-content:center"><button class="kb" id="gagain">Nochmal spielen</button><button class="kb ghost" id="gback">Einstellungen</button></div></div>';
   $("gagain").onclick=startGame;$("gback").onclick=gameView};
  step()}
 // Lernkarten: Vorderseite raten, umdrehen, «gewusst» / «nochmal»
 async function cards(){
  const g=S.game,b=body(),{F,A}=pool();let n=0,known=0;
  const one=async()=>{
   if(n>=g.n){b.innerHTML='<div class="kn-card kq" style="text-align:center"><div style="font-size:54px">🗂️</div><h3>Geschafft!</h3><p>'+known+' von '+g.n+' Karten gewusst.</p><div class="kn-row" style="justify-content:center"><button class="kb" id="gagain">Weitere Karten</button><button class="kb ghost" id="gback">Einstellungen</button></div></div>';$("gagain").onclick=cards;$("gback").onclick=gameView;return}
   b.innerHTML='<div class="kn-card"><div class="kn-load">Karte wird vorbereitet …</div></div>';
   const useA=g.thema==="act"||g.thema==="film"||(g.thema==="mix"&&Math.random()<.5),id0=useA?null:null;
   let front,back,id;
   if(useA){const a=pickW(A,x=>x.id),w=await wiki(aq(a));if(!w.img){return one()}id=a.id;const fs=a.films.filter(f=>inEp(f,g.epoche)).sort((x,y)=>y.y-x.y);front='<img class="kq-img" alt="" src="'+esc(w.img)+'"><h3>Wer ist das?</h3>';back='<h3>'+esc(a.n)+'</h3><p>'+esc(fs.slice(0,4).map(f=>f.t+" ("+f.y+")").join(" · "))+'</p><p class="kn-mut">'+esc((w.x||"").slice(0,220))+'</p>'}
   else{const f=pickW(F,x=>x.id),w=await wiki(fq(f));id=f.id;front=(w.img?'<img class="kq-img po" alt="" src="'+esc(w.img)+'">':'')+'<h3>'+esc(f.t)+' <small>('+f.y+')</small></h3><p>Wer spielt mit?</p>';back='<h3>Besetzung</h3><p>'+esc(f.c.join(", "))+'</p>'}
   b.innerHTML='<div class="kn-card kq"><div class="kq-h"><span>Karte '+(n+1)+' / '+g.n+'</span><span>✅ '+known+'</span></div><div class="kn-bar"><i style="width:'+Math.round(n/g.n*100)+'%"></i></div><div class="kcard" id="kcard">'+front+'</div><div class="kn-row" id="kact" style="justify-content:center"><button class="kb" id="kflip">Umdrehen</button></div></div>';
   $("kflip").onclick=()=>{$("kcard").innerHTML=back;$("kcard").classList.add("back");$("kact").innerHTML='<button class="kb ghost" id="kno">🔁 Nochmal üben</button><button class="kb" id="kyes">✅ Gewusst</button>';
    const fin=yes=>{const s=stats();const it=s.items[id]||(s.items[id]={ok:0,ko:0});const l=ld(KL,{});if(yes){it.ok++;known++;l[id]=Math.min(3,(l[id]||0)+1)}else{it.ko++;l[id]=Math.max(0,(l[id]||0)-1)}sv(KSTAT,s);sv(KL,l);n++;one()};
    $("kyes").onclick=()=>fin(true);$("kno").onclick=()=>fin(false)}};
  one()}
 // ------------------------------------------------ Gemerkte Filme auch auf der Startseite (lesen dort aus KW)
 const css=document.createElement("style");css.textContent=`
 #pg-kino{max-width:1000px;margin:0 auto;padding:0 12px 60px}
 .kn{--kg:#f5c451;--kr:#e5484d;--kb:#0b0f1a;--kc:#141a2b;--kl:#232c45;--kt:#e8ecf7;--km:#97a1bd;background:radial-gradient(1200px 500px at 50% -120px,#1d2850 0,#0b0f1a 60%);color:var(--kt);border-radius:22px;padding:16px;box-shadow:0 10px 40px #0008;margin-top:4px}
 .kn a{color:var(--kg)}.kn h2,.kn h3,.kn h4{margin:0 0 8px}.kn p{margin:6px 0}
 .kn-hero{position:relative;padding:18px 16px 14px;border-radius:18px;background:linear-gradient(135deg,#1a2140,#2b1a3f);border:1px solid #ffffff14;overflow:hidden}
 .kn-hero:before,.kn-hero:after{content:"";position:absolute;left:0;right:0;height:10px;background:repeating-linear-gradient(90deg,#0b0f1a 0 14px,transparent 14px 26px);opacity:.55}
 .kn-hero:before{top:0}.kn-hero:after{bottom:0}
 .kn-h1{font-size:30px;font-weight:800;letter-spacing:.02em;color:var(--kg);margin-top:6px}.kn-hero p{color:var(--km);margin:2px 0 12px}
 .kn-reg,.kn-gen,.kn-links{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
 .kc{border:1px solid #ffffff26;background:#ffffff0d;color:var(--kt);border-radius:999px;padding:7px 14px;font:inherit;font-size:14px;cursor:pointer;text-decoration:none;display:inline-block}
 .kc:hover{background:#ffffff1c}.kc.on{background:var(--kg);border-color:var(--kg);color:#1b1500;font-weight:700}.kc.add{border-style:dashed}
 .kn-tabs{display:flex;gap:6px;overflow-x:auto;margin:14px 0 10px;padding-bottom:4px;scrollbar-width:thin}
 .kt{flex:0 0 auto;border:0;background:#ffffff0d;color:var(--kt);padding:10px 15px;border-radius:12px;font:inherit;font-weight:600;cursor:pointer;white-space:nowrap}
 .kt.on{background:linear-gradient(135deg,var(--kg),#e59b1a);color:#1b1500}
 .kn-wl{margin:0 0 10px;font-size:13px;color:var(--km);display:flex;gap:6px;flex-wrap:wrap;align-items:center}
 .kn-card{background:var(--kc);border:1px solid #ffffff12;border-radius:16px;padding:16px;margin-bottom:12px}
 .kn-card label{display:block;margin:12px 0 2px;font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--km)}
 .kn-mut{color:var(--km);font-size:13px}.kn-warn{background:#f5c45118;border:1px solid #f5c45155;border-radius:10px;padding:8px 10px;font-size:13px}
 .kn-load{padding:26px;text-align:center;color:var(--km)}
 .kn input,.kn select{background:#0b0f1a;color:var(--kt);border:1px solid #ffffff26;border-radius:10px;padding:10px 12px;font:inherit;min-width:0}
 .kn-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}.kn-row input{flex:1;min-width:160px}
 .kb{border:0;background:linear-gradient(135deg,var(--kg),#e59b1a);color:#1b1500;font-weight:700;border-radius:12px;padding:10px 16px;font:inherit;font-weight:700;cursor:pointer;text-decoration:none;display:inline-block}
 .kb.ghost{background:#ffffff12;color:var(--kt);border:1px solid #ffffff26;font-weight:600}.kb.big{padding:13px 26px;font-size:17px}.kb.on{background:#2e9e62;color:#fff}.kb:disabled{opacity:.5}
 .kn a.kb{color:#1b1500}.kn a.kb.ghost{color:var(--kt)}
 .kn-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:12px;margin:12px 0}.kn-grid.sm{grid-template-columns:repeat(auto-fill,minmax(110px,1fr))}
 .kp{position:relative;background:var(--kl);border-radius:12px;overflow:hidden;cursor:pointer;transition:transform .15s,box-shadow .15s;border:1px solid #ffffff10}
 .kp:hover,.kp:focus{transform:translateY(-4px);box-shadow:0 10px 24px #000a;outline:0}
 .kp img{width:100%;aspect-ratio:2/3;object-fit:cover;display:block}.kp-no{aspect-ratio:2/3;display:grid;place-items:center;font-size:40px;background:#1a2138}
 .kp-t{padding:8px 9px 10px;font-weight:700;font-size:13px;line-height:1.25}.kp-t small{display:block;color:var(--km);font-weight:500;margin-top:2px}
 .kp-b{position:absolute;left:8px;top:8px;background:#000c;color:#fff;border-radius:8px;padding:2px 8px;font-size:12px;font-weight:700}.kp-b.new{background:var(--kr)}
 .kp-r{position:absolute;right:8px;top:8px;background:#000c;color:var(--kg);border-radius:8px;padding:2px 7px;font-size:12px;font-weight:700}
 .kn-cin{display:flex;gap:10px;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #ffffff12}.kn-cin:last-of-type{border-bottom:0}
 .kn-ol{padding-left:20px;color:var(--km)}.kn-ol li{margin:4px 0}.kn-ul{padding-left:18px}.kn-ul li{margin:5px 0}
 .kf{display:flex;gap:14px}.kf-ico{font-size:44px}.kf-b{flex:1;min-width:0}.kf-when{font-weight:600;margin-top:4px}
 .kf-cd{display:inline-block;margin:10px 0 2px;padding:5px 14px;border-radius:999px;background:#ffffff12;font-weight:700;color:var(--kg)}.kf-cd.run{background:var(--kr);color:#fff}
 .kdlg{border:0;border-radius:20px;padding:0;max-width:760px;width:94vw;max-height:92vh;overflow:auto;background:#0b0f1a;color:var(--kt,#e8ecf7);box-shadow:0 20px 80px #000}
 .kdlg::backdrop{background:#000b;backdrop-filter:blur(3px)}
 .kdlg{--kg:#f5c451;--km:#97a1bd;--kt:#e8ecf7;--kc:#141a2b;--kl:#232c45;--kr:#e5484d}
 .kdlg a{color:var(--kg)}.kdlg .kx{position:sticky;top:10px;float:right;margin:10px;z-index:3;border:0;background:#000b;color:#fff;border-radius:50%;width:38px;height:38px;font-size:16px;cursor:pointer}
 .kd-bd{height:190px;background-size:cover;background-position:center;margin-bottom:-70px}
 .kd-top{display:flex;gap:16px;padding:16px;position:relative}.kd-po{width:130px;height:195px;object-fit:cover;border-radius:12px;box-shadow:0 8px 24px #000a;flex:none}.kd-sm{width:54px;height:54px;border-radius:50%;object-fit:cover}
 .kd-meta{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.kd-meta span{background:#ffffff14;border-radius:999px;padding:3px 10px;font-size:12px}
 .kd-sec{padding:4px 16px 16px}.kd-vid{position:relative;aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:#000}.kd-vid iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
 .kd-cast{display:flex;gap:10px;overflow-x:auto;padding-bottom:6px}.kd-c{flex:0 0 96px;border:0;background:var(--kl);border-radius:12px;overflow:hidden;color:var(--kt);text-align:left;cursor:pointer;padding:0 0 8px}.kd-c img{width:100%;aspect-ratio:2/3;object-fit:cover}.kd-c b,.kd-c small{display:block;padding:4px 7px 0;font-size:12px;line-height:1.2}.kd-c small{color:var(--km)}
 .kq-h{display:flex;justify-content:space-between;color:var(--km);font-weight:600;margin-bottom:6px}
 .kn-bar{height:7px;border-radius:9px;background:#ffffff14;overflow:hidden;margin:8px 0}.kn-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--kg),#ff8a3d);border-radius:9px;transition:width .3s}
 .kq-img{display:block;margin:12px auto;max-width:100%;max-height:300px;border-radius:14px;object-fit:cover;box-shadow:0 8px 24px #000a}.kq-img.po{max-height:340px}
 .kq-o{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0}@media(max-width:560px){.kq-o{grid-template-columns:1fr}}
 .ko{border:1px solid #ffffff26;background:var(--kl);color:var(--kt);border-radius:14px;padding:14px;font:inherit;font-weight:600;cursor:pointer;text-align:left}
 .ko:hover:not(:disabled){border-color:var(--kg);background:#2c3756}.ko.right{background:#1f7a4d;border-color:#39d98a;color:#fff}.ko.wrong{background:#8f2a2f;border-color:#ff6b72;color:#fff}.ko:disabled{cursor:default}
 .kfb{border-radius:14px;padding:12px 14px;margin-top:6px}.kfb.ok{background:#1f7a4d33;border:1px solid #39d98a66}.kfb.ko{background:#8f2a2f33;border:1px solid #ff6b7266}.kfb .kb{margin-top:10px}
 .kcard{min-height:200px;border-radius:16px;background:var(--kl);padding:18px;text-align:center;margin:12px 0;display:flex;flex-direction:column;justify-content:center;align-items:center}.kcard.back{background:linear-gradient(135deg,#1f2b52,#3a2350)}
 .kn-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;text-align:center}.kn-stats b{display:block;font-size:24px;color:var(--kg)}.kn-stats small{color:var(--km)}
 @media(max-width:560px){.kn{padding:10px;border-radius:16px}.kd-po{width:96px;height:144px}.kn-stats{grid-template-columns:repeat(2,1fr)}.kf{flex-direction:column}}`;
 document.head.appendChild(css);
 function render(){shell();show()}
 window.addEventListener("seite",e=>{if(e.detail==="kino")render()});
 if(!root.hidden)render();
})();
