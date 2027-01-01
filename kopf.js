// Kopfbereich: rechts neben dem Titel «⚙️ Einstellungen» (Ansicht, Abgleich, Link, Design, Hintergrund, App, Zugang),
// darunter Sprungknöpfe zu den wichtigsten Bereichen der Startseite.
(function(){
 const JUMP=[["wx","🌤️","Wetter"],["salsa","💃","Salsa-Anlässe"],["plaene","📅","Unsere Pläne"],["laeden","💳","Store-Cards"]];
 const css=document.createElement("style");css.textContent=`
 header .hrow{display:flex;align-items:center;justify-content:space-between;gap:10px}header .hrow h1{margin:0}
 #setbtn{white-space:nowrap}
 .tools.setpanel{display:none}
 .tools.setpanel.open{display:flex;flex-direction:column;align-items:stretch;gap:8px;position:fixed;z-index:9990;top:64px;right:12px;width:min(300px,calc(100vw - 24px));max-height:calc(100vh - 90px);overflow:auto;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:16px;padding:12px;box-shadow:0 12px 40px #0005;margin:0}
 .tools.setpanel.open .chip{text-align:left;justify-content:flex-start;width:100%}
 .setpanel .sph{font-weight:800;margin:0 0 2px}
 #setback{position:fixed;inset:0;z-index:9989;background:#0004;display:none}#setback.open{display:block}
 .jumps{display:flex;gap:8px;flex-wrap:nowrap;overflow-x:auto;margin:10px -14px 0;padding:2px 14px 6px;-webkit-overflow-scrolling:touch;touch-action:pan-x;scrollbar-width:none;cursor:grab}.jumps::-webkit-scrollbar{display:none}.jumps .chip{white-space:nowrap;flex:0 0 auto}`;document.head.appendChild(css);
 function go(id){const n=()=>{const el=document.querySelector('#pg-start [data-id="'+id+'"]');if(el)el.scrollIntoView({behavior:"smooth",block:"start"});return !!el};
  if(location.hash!=="#start"&&location.hash!==""){location.hash="#start";setTimeout(n,350)}else n()}
 function init(){const h=document.querySelector("header .wrap"),t=h&&h.querySelector(".tools"),h1=h&&h.querySelector("h1");if(!h||!t||!h1||document.getElementById("setbtn"))return;
  const row=document.createElement("div");row.className="hrow";h1.parentNode.insertBefore(row,h1);row.appendChild(h1);
  const b=document.createElement("button");b.type="button";b.className="chip";b.id="setbtn";b.textContent="⚙️ Einstellungen";row.appendChild(b);
  t.classList.add("setpanel");const ph=document.createElement("div");ph.className="sph";ph.textContent="⚙️ Einstellungen";t.insertBefore(ph,t.firstChild);
  const bk=document.createElement("div");bk.id="setback";document.body.appendChild(bk);
  const close=()=>{t.classList.remove("open");bk.classList.remove("open")};
  b.onclick=()=>{const o=!t.classList.contains("open");t.classList.toggle("open",o);bk.classList.toggle("open",o)};bk.onclick=close;
  t.addEventListener("click",e=>{if(e.target.closest("button,a"))setTimeout(close,0)});
  const j=document.createElement("div");j.className="jumps";j.innerHTML=JUMP.map(x=>'<button type="button" class="chip" data-j="'+x[0]+'">'+x[1]+' '+x[2]+'</button>').join("");
  h.appendChild(j);(function(){let x=0,sl=0,on=false,mv=false;j.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;on=true;mv=false;x=e.clientX;sl=j.scrollLeft});window.addEventListener('pointermove',e=>{if(!on)return;const d=e.clientX-x;if(Math.abs(d)>4)mv=true;j.scrollLeft=sl-d});window.addEventListener('pointerup',()=>{on=false});j.addEventListener('click',e=>{if(mv){e.stopPropagation();e.preventDefault();mv=false}},true)})();j.querySelectorAll("[data-j]").forEach(x=>x.onclick=()=>go(x.dataset.j))}
 init();window.addEventListener("load",init);setTimeout(init,300);setTimeout(init,1200);
})();
