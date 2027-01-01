// Bereiche der App: Anlässe · Wanderungen · Ferien (jede Seite mit eigener Adresse #anlaesse #wandern #ferien)
(function(){
 const K="events-wangen-pagenames",P=[["start","🏠","Start"],["anlaesse","🎉","Anlässe"],["kino","🎬","Kino"],["wandern","🥾","Wanderungen"],["ferien","✈️","Ferien"],["laeden","🛍️","Läden"]];
 const INTRO={start:"Wetter, Pläne und Ausflüge für Wangen an der Aare – alles, was wir ausgewählt haben, auf einen Blick.",kino:"Kino: aktuelle Filme mit Trailern, Festivals, Schauspieler – und ein Quiz zum Lernen.",anlaesse:"Anlässe im Umkreis von Wangen an der Aare – ohne Doppelte, filterbar nach Zeit und Distanz.",wandern:"Wanderungen im Umkreis von Wangen an der Aare – suchen, merken, planen und gemacht abhaken.",laeden:"Lieblingsläden mit Aktionen und deine Kundenkarten – zum schnellen Vorzeigen an der Kasse.",ferien:"Ferien planen: Anbieter vergleichen, Reisedaten wählen und den Endpreis berechnen."};
 let N={};try{N=JSON.parse(localStorage.getItem(K)||"{}")}catch(e){}
 const nav=document.getElementById("mainnav");let cur="start";
 const nm=p=>N[p[0]]||p[2];
 function draw(){
  nav.innerHTML=P.map(p=>'<a href="#'+p[0]+'" class="'+(p[0]===cur?"on":"")+'" data-p="'+p[0]+'"><span>'+p[1]+'</span> <b class="pn">'+esc(nm(p))+'</b>'+(p[0]===cur?'<i class="ed" title="Name dieser Seite ändern">✎</i>':'')+'</a>').join("");
  nav.querySelectorAll(".ed").forEach(b=>b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();rename()});
  document.querySelectorAll(".pgname").forEach(el=>el.textContent=nm(P.find(p=>p[0]===cur)));
 }
 function rename(){
  const p=P.find(x=>x[0]===cur),a=nav.querySelector('a.on'),pn=a.querySelector(".pn");
  const i=document.createElement("input");i.value=nm(p);i.maxLength=24;i.style.cssText="width:130px;padding:4px 6px;border-radius:8px;border:0;font:inherit;color:#123";
  a.onclick=e=>e.preventDefault();pn.replaceWith(i);a.querySelector(".ed").remove();i.focus();i.select();
  const done=()=>{const v=i.value.trim();if(v&&v!==p[2])N[p[0]]=v;else delete N[p[0]];try{localStorage.setItem(K,JSON.stringify(N))}catch(e){}draw()};
  i.onblur=done;i.onkeydown=e=>{if(e.key==="Enter")i.blur();if(e.key==="Escape"){i.value=nm(p);i.blur()}};
 }
 function show(){
  const h=(location.hash||"#start").slice(1);cur=P.some(p=>p[0]===h)?h:"start";
  P.forEach(p=>{const el=document.getElementById("pg-"+p[0]);if(el)el.hidden=p[0]!==cur});
  const intro=document.querySelector("header p");if(intro)intro.textContent=INTRO[cur];
  draw();window.scrollTo(0,0);
  window.dispatchEvent(new CustomEvent("seite",{detail:cur}));
 }
 window.addEventListener("hashchange",show);
 // Seitentitel folgt dem App-Titel (ändert sich beim Umbenennen automatisch)
 const h1=document.querySelector("h1");if(h1&&window.MutationObserver)new MutationObserver(()=>{document.title=h1.textContent}).observe(h1,{childList:true,characterData:true,subtree:true});
 window.seiteName=()=>nm(P.find(p=>p[0]===cur));
 show();
})();
