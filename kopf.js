// Kopfbereich: rechts neben dem Titel «⚙️ Einstellungen» (Ansicht, Abgleich, Link, Design, Hintergrund, App, Zugang),
// darunter Sprungknöpfe zu den wichtigsten Bereichen der Startseite.
(function(){
 const JUMP=[["wx","🌤️","Wetter"],["salsa","💃","Salsa-Anlässe"],["plaene","📅","Unsere Pläne"],["laeden","💳","Store-Cards"],["alles","🗂️","Alles"]];
 const KS="events-wangen-sektion",isMob=()=>matchMedia("(max-width:719px)").matches||document.documentElement.dataset.view==="mobil";
 const sek=()=>{const v=localStorage.getItem(KS);return JUMP.some(x=>x[0]===v)?v:"wx"};
 function applySek(){const m=isMob(),v=m?sek():"alles";document.documentElement.dataset.sek=v;document.querySelectorAll("#jumpbar [data-j]").forEach(b=>b.classList.toggle("on",m&&b.dataset.j===v))}
 const css=document.createElement("style");css.textContent=`
 header .hrow{display:flex;align-items:center;justify-content:space-between;gap:10px}header .hrow h1{margin:0}
 #setbtn{white-space:nowrap}
 .tools.setpanel{display:none}
 .tools.setpanel.open{display:flex;flex-direction:column;align-items:stretch;gap:8px;position:fixed;z-index:9990;top:64px;right:12px;width:min(300px,calc(100vw - 24px));max-height:calc(100vh - 90px);overflow:auto;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:16px;padding:12px;box-shadow:0 12px 40px #0005;margin:0}
 .tools.setpanel.open .chip{text-align:left;justify-content:flex-start;width:100%}
 .setpanel .sph{font-weight:800;margin:0 0 2px}
 #setback{position:fixed;inset:0;z-index:9989;background:#0004;display:none}#setback.open{display:block}
 #jumpbar{margin:0;padding:0 14px}
 @media (min-width:720px){html:not([data-view=mobil]) #jumpbar [data-j=alles]{display:none}}
 @media (max-width:719px){#jumpbar{position:sticky;top:0;z-index:60;background:var(--bg);padding:6px 14px 4px;box-shadow:0 2px 10px #0002}#jumpbar .jumps{margin:0 -14px;padding:2px 14px 4px}}
 html[data-view=mobil] #jumpbar{position:sticky;top:0;z-index:60;background:var(--bg);padding:6px 14px 4px;box-shadow:0 2px 10px #0002}html[data-view=mobil] #jumpbar .jumps{margin:0 -14px;padding:2px 14px 4px}
 html[data-sek=wx] #pg-start .card:not([data-id=wx]):not([data-id=webcams]):not([data-id=karten]){display:none!important}
 html[data-sek=salsa] #pg-start .card:not([data-id=salsa]){display:none!important}
 html[data-sek=plaene] #pg-start .card[data-id=wx],html[data-sek=plaene] #pg-start .card[data-id=webcams],html[data-sek=plaene] #pg-start .card[data-id=karten],html[data-sek=plaene] #pg-start .card[data-id=salsa],html[data-sek=plaene] #pg-start .card[data-id=laeden]{display:none!important}
 html[data-sek=laeden] #pg-start .card:not([data-id=laeden]){display:none!important}
 html[data-sek=salsa] #pg-start .swtop,html[data-sek=plaene] #pg-start .swtop,html[data-sek=laeden] #pg-start .swtop{display:none!important}
 .jumps{display:flex;gap:8px;flex-wrap:nowrap;overflow-x:auto;margin:10px -14px 0;padding:2px 14px 6px;-webkit-overflow-scrolling:touch;touch-action:pan-x;scrollbar-width:none;cursor:grab}.jumps::-webkit-scrollbar{display:none}.jumps .chip{white-space:nowrap;flex:0 0 auto}`;document.head.appendChild(css);
 function go(id){const n=()=>{const el=document.querySelector('#pg-start [data-id="'+id+'"]');if(el)el.scrollIntoView({behavior:"smooth",block:"start"});return !!el};
  if(location.hash!=="#start"&&location.hash!==""){location.hash="#start";setTimeout(n,350)}else n()}
 function init(){const h=document.querySelector("header .wrap"),t=h&&h.querySelector(".tools"),h1=h&&h.querySelector("h1");if(!h||!t||!h1||document.getElementById("setbtn"))return;
  const row=document.createElement("div");row.className="hrow";h1.parentNode.insertBefore(row,h1);row.appendChild(h1);
  const b=document.createElement("button");b.type="button";b.className="chip";b.id="setbtn";b.textContent="⚙️ Einstellungen";row.appendChild(b);
  // Anmelden bei Eventfrog / Ticketcorner: je Person ein eigener Zugang (nur Links, keine Passwörter – die merkt sich der Browser/Schlüsselbund)
  (function(){const SITES=[["ef","Eventfrog","#f26a21","E","https://www.eventfrog.ch/de/login.html"],["tc","Ticketcorner","#0a64c8","T","https://www.ticketcorner.ch/"]],PPL=["Beat","Daniela"],K="events-wangen-login",ld=()=>{try{return JSON.parse(localStorage.getItem(K)||"{}")}catch(e){return{}}},sv=o=>{try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}};
   const g=document.createElement("span");g.className="hsso";SITES.forEach(x=>{const c=document.createElement("button");c.type="button";c.className="chip hsb";c.title=x[1]+" anmelden";c.setAttribute("aria-label",x[1]+" anmelden");c.innerHTML='<i style="background:'+x[2]+'">'+x[3]+'</i><span>'+x[1]+'</span>';c.onclick=e=>{e.stopPropagation();pop(c,x)};g.appendChild(c)});row.appendChild(g);
   const st=document.createElement("style");st.textContent=".hsso{display:flex;gap:6px;flex-wrap:wrap}.hsb{display:inline-flex;align-items:center;gap:6px}.hsb i{font-style:normal;color:#fff;font-weight:800;width:20px;height:20px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;font-size:12px}.hpop{position:fixed;z-index:9600;background:var(--card,#fff);color:var(--ink,#123);border:1px solid var(--line,#d6e4e2);border-radius:14px;padding:10px;box-shadow:0 8px 28px #0004;min-width:250px;max-width:92vw}.hpop .pr{display:flex;align-items:center;gap:6px;margin:6px 0}.hpop .pr b{min-width:62px}.hpop a.chip{text-decoration:none}.hpop small{display:block;opacity:.7;font-size:11px;margin-top:6px}";document.head.appendChild(st);
   function pop(btn,x){document.querySelectorAll(".hpop").forEach(p=>p.remove());const o=ld(),m=document.createElement("div");m.className="hpop";
    m.innerHTML='<b>'+x[1]+' – Anmelden</b>'+PPL.map(p=>{const k=x[0]+"|"+p,u=o[k]||x[4];return '<div class="pr"><b>'+p+'</b><a class="chip on" target="_blank" rel="noopener" href="'+u.replace(/"/g,"&quot;")+'" data-k="'+k+'">Anmelden ↗</a><button type="button" class="chip" data-e="'+k+'" title="Eigenen Link festlegen">✏️</button>'+(o["t|"+k]?'<span class="ss">zuletzt '+new Date(o["t|"+k]).toLocaleDateString("de-CH")+'</span>':'')+'</div>'}).join("")+'<small>Jede Person hat ihren eigenen Link (✏️ = z. B. eigene Kontoseite). Passwörter speichert die App nicht: Beim ersten Mal «Passwort speichern» im Browser bestätigen, danach meldet ihr euch mit einem Tipp wieder an.</small>';
    const r=btn.getBoundingClientRect();m.style.top=(r.bottom+6)+"px";m.style.left=Math.max(8,Math.min(r.left,innerWidth-270))+"px";document.body.appendChild(m);
    m.querySelectorAll("[data-k]").forEach(a=>a.addEventListener("click",()=>{const q=ld();q["t|"+a.dataset.k]=Date.now();sv(q)}));
    m.querySelectorAll("[data-e]").forEach(e=>e.onclick=()=>{const k=e.dataset.e,q=ld(),v=prompt("Eigener Link für "+k.split("|")[1]+" bei "+x[1]+" (leer = Standard):",q[k]||x[4]);if(v===null)return;if(v.trim()&&/^https:\/\//.test(v.trim()))q[k]=v.trim();else delete q[k];sv(q);m.remove();pop(btn,x)});
    m.addEventListener("click",e=>e.stopPropagation());setTimeout(()=>document.addEventListener("click",function f(){m.remove();document.removeEventListener("click",f)}),0)}})();
  t.classList.add("setpanel");const rl=document.createElement("button");rl.type="button";rl.className="chip";rl.id="reloadapp";rl.textContent="🔄 App neu laden (aktuelle Version)";rl.onclick=async()=>{try{const rg=await navigator.serviceWorker.getRegistrations();await Promise.all(rg.map(x=>x.unregister()))}catch(e){}try{const k=await caches.keys();await Promise.all(k.map(x=>caches.delete(x)))}catch(e){}location.replace(location.pathname+"?neu="+Date.now()+location.hash)};t.appendChild(rl);const vr=document.createElement("div");vr.className="ss";vr.style.cssText="font-size:12px;opacity:.7;text-align:center";vr.textContent="Version "+"2027-01-01 · Webcam-Live + iPhone-Vollbild";t.appendChild(vr);const ph=document.createElement("div");ph.className="sph";ph.textContent="⚙️ Einstellungen";t.insertBefore(ph,t.firstChild);
  const bk=document.createElement("div");bk.id="setback";document.body.appendChild(bk);
  const close=()=>{t.classList.remove("open");bk.classList.remove("open")};
  b.onclick=()=>{const o=!t.classList.contains("open");t.classList.toggle("open",o);bk.classList.toggle("open",o)};bk.onclick=close;
  t.addEventListener("click",e=>{if(e.target.closest("button,a"))setTimeout(close,0)});
  const j=document.createElement("div");j.className="jumps";j.innerHTML=JUMP.map(x=>'<button type="button" class="chip" data-j="'+x[0]+'">'+x[1]+' '+x[2]+'</button>').join("");
  const jb=document.createElement("div");jb.id="jumpbar";jb.appendChild(j);h.parentNode.parentNode.insertBefore(jb,h.parentNode.nextSibling);(function(){let x=0,sl=0,on=false,mv=false;j.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;on=true;mv=false;x=e.clientX;sl=j.scrollLeft});window.addEventListener('pointermove',e=>{if(!on)return;const d=e.clientX-x;if(Math.abs(d)>4)mv=true;j.scrollLeft=sl-d});window.addEventListener('pointerup',()=>{on=false});j.addEventListener('click',e=>{if(mv){e.stopPropagation();e.preventDefault();mv=false}},true)})();j.querySelectorAll("[data-j]").forEach(x=>x.onclick=()=>{if(isMob()){localStorage.setItem(KS,x.dataset.j);applySek();const st=()=>window.scrollTo({top:0,behavior:"smooth"});if(location.hash!=="#start"&&location.hash!==""){location.hash="#start";setTimeout(st,350)}else st()}else go(x.dataset.j)});applySek()}
 applySek();matchMedia("(max-width:719px)").addEventListener&&matchMedia("(max-width:719px)").addEventListener("change",applySek);new MutationObserver(applySek).observe(document.documentElement,{attributes:true,attributeFilter:["data-view"]});
 init();window.addEventListener("load",init);setTimeout(init,300);setTimeout(init,1200);
})();
