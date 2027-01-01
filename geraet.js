// Geräte-Ansicht: Automatisch / Handy / iPad (Tablet) / Desktop – gespeichert pro Gerät
(function(){
 const K="events-wangen-view";
 const MODES=[
  ["auto","🔄","Automatisch","Passt sich dem Gerät und der Drehung an (empfohlen)"],
  ["mobil","📱","Handy","iPhone 18 Pro Max, iPhone-Modelle, Samsung Galaxy S24 Ultra und andere Smartphones – Navigation unten, grosse Tasten"],
  ["tablet","📲","iPad / Tablet","iPad, Galaxy Tab – zwei Spalten. Auch für aufgeklappte Faltgeräte (z. B. ein künftiges iPhone Duo 2) vorgesehen"],
  ["desktop","🖥️","Desktop","PC und Laptop mit grossem Bildschirm"]];
 const pref=()=>{const m=localStorage.getItem(K)||"auto";return MODES.some(x=>x[0]===m)?m:"auto"};
 function eff(){const m=pref();if(m!=="auto")return m;const w=window.innerWidth;return w<=640?"mobil":w<=1100?"tablet":"desktop"}
 function apply(){
  const v=eff(),h=document.documentElement,old=h.getAttribute("data-view");h.setAttribute("data-view",v);
  const p=document.getElementById("panel");if(p&&old!==v){if(v==="mobil")p.classList.add("fold");else p.classList.remove("fold")}
  const b=document.getElementById("viewbtn");if(b){const m=MODES.find(x=>x[0]===pref());b.textContent=m[1]+" Ansicht"+(pref()==="auto"?"":": "+m[2])}
  const tc=document.querySelector('meta[name=theme-color]');if(tc)tc.content=v==="mobil"?"#0e7c86":"#0e7c86"}
 function dialog(){
  const ov=document.createElement("div");ov.style.cssText="position:fixed;inset:0;background:#000a;z-index:9999;display:flex;align-items:center;justify-content:center;padding:14px";
  const cur=pref();
  ov.innerHTML='<div style="background:var(--card,#fff);color:var(--ink,#111);border-radius:20px;max-width:480px;width:100%;max-height:90vh;overflow:auto;padding:18px;box-shadow:0 10px 40px #0006"><h2 style="margin:0 0 4px">📐 Ansicht wählen</h2><p style="margin:0 0 12px;color:var(--mut,#666);font-size:14px">Gilt nur für dieses Gerät. Aktuell erkannt: <b>'+({mobil:"Handy",tablet:"iPad / Tablet",desktop:"Desktop"}[eff()])+'</b> ('+window.innerWidth+' px breit)</p>'
   +MODES.map(m=>'<button data-m="'+m[0]+'" style="display:flex;gap:12px;align-items:center;width:100%;text-align:left;margin:8px 0;padding:12px;border-radius:14px;border:2px solid '+(cur===m[0]?"var(--aare,#0e7c86)":"var(--line,#ddd)")+';background:'+(cur===m[0]?"var(--bg,#eef)":"transparent")+';color:inherit;font:inherit;cursor:pointer"><span style="font-size:30px">'+m[1]+'</span><span><b>'+m[2]+'</b><br><small style="color:var(--mut,#666)">'+m[3]+'</small></span></button>').join("")
   +'<button id="vx" style="margin-top:6px;padding:10px 14px;border-radius:10px;border:1px solid var(--line,#ccc);background:transparent;color:inherit;font:inherit;cursor:pointer">Schliessen</button></div>';
  document.body.appendChild(ov);
  const close=()=>ov.remove();ov.onclick=e=>{if(e.target===ov)close()};ov.querySelector("#vx").onclick=close;
  ov.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{localStorage.setItem(K,b.dataset.m);apply();close()})}
 function init(){
  const t=document.querySelector(".tools");
  if(t&&!document.getElementById("viewbtn")){const b=document.createElement("button");b.className="chip";b.id="viewbtn";b.type="button";b.onclick=dialog;t.insertBefore(b,t.firstChild)}
  apply()}
 apply();
 window.addEventListener("resize",()=>{if(pref()==="auto")apply()});
 window.addEventListener("orientationchange",()=>setTimeout(apply,200));
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
 window.ansicht=()=>eff();
})();
