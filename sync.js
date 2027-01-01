// Abgleich zwischen Geräten (ohne Konto, ohne Server): Daten als Datei senden, auf dem anderen Gerät zusammenführen.
// Nichts wird überschrieben oder gelöscht – es kommt nur dazu, was auf dem eigenen Gerät noch fehlt.
(function(){
 const P="events-wangen-",NO=["start-layout","bg","skin","view","partner","me","owner","gast","codes","tmdb","geo","kino-wiki","kino-stats","kino-regions","apptitle-v2","laeden-zu","sync-last"];
 const keys=()=>Object.keys(localStorage).filter(k=>k.startsWith(P)&&!NO.includes(k.slice(P.length)));
 const pj=v=>{try{return JSON.parse(v)}catch(e){return undefined}};
 function pack(){const d={};keys().forEach(k=>d[k]=localStorage.getItem(k));return {app:"kompass",v:1,t:Date.now(),d}}
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 function mergeVal(a,b){ // a = lokal, b = eingehend; lokal gewinnt bei Konflikt
  if(a===undefined||a===null)return b;if(b===undefined||b===null)return a;
  if(Array.isArray(a)&&Array.isArray(b)){const out=a.slice();b.forEach(x=>{const id=x&&typeof x==="object"?x.id:undefined;if(id!==undefined?!out.some(y=>y&&y.id===id):!out.some(y=>same(y,x)))out.push(x)});return out}
  if(a&&b&&typeof a==="object"&&typeof b==="object"&&!Array.isArray(a)&&!Array.isArray(b)){const o=Object.assign({},a);Object.keys(b).forEach(k=>{o[k]=k in a?mergeVal(a[k],b[k]):b[k]});return o}
  return a}
 function merge(pk){let n=0;Object.keys(pk.d||{}).forEach(k=>{if(!k.startsWith(P)||NO.includes(k.slice(P.length)))return;const cur=localStorage.getItem(k),inc=pk.d[k];if(cur===null){localStorage.setItem(k,inc);n++;return}
   const a=pj(cur),b=pj(inc);if(a===undefined||b===undefined)return;const m=mergeVal(a,b);if(!same(m,a)){try{localStorage.setItem(k,JSON.stringify(m));n++}catch(e){}}});return n}
 function dialog(){const ov=document.createElement("div");ov.style.cssText="position:fixed;inset:0;background:#0009;z-index:9999;display:flex;align-items:center;justify-content:center;padding:12px";
  const last=localStorage.getItem(P+"sync-last");
  ov.innerHTML='<div class="ladbox" style="background:var(--card);color:var(--ink);border-radius:18px;max-width:460px;width:100%;padding:16px;box-shadow:0 10px 40px #0006"><h3 style="margin:0 0 6px">🔄 Abgleich Beat ⇄ Daniela</h3>'
   +'<p class="ss" style="margin:0 0 10px">So gleicht ihr eure Geräte ab – in zwei Schritten:</p>'
   +'<p style="margin:0 0 4px"><b>1. Senden</b> – auf dem Gerät mit den neuen Daten:</p><button type="button" class="chip on" id="sy-out">📤 Daten senden</button>'
   +'<p class="ss" style="margin:4px 0 12px">Am Handy öffnet sich das Teilen-Menü (z. B. WhatsApp). Am Computer wird eine Datei gespeichert.</p>'
   +'<p style="margin:0 0 4px"><b>2. Empfangen</b> – auf dem anderen Gerät:</p><label class="chip" style="cursor:pointer;margin:0">📥 Daten einlesen<input id="sy-in" type="file" accept=".json,application/json" style="display:none"></label>'
   +'<p class="ss" style="margin:4px 0 8px">Es wird nur ergänzt, was fehlt. Nichts wird gelöscht oder überschrieben. Eure Ansicht, Skin und Hintergrund bleiben wie sie sind.</p>'
   +'<p class="ss" id="sy-msg" style="margin:0 0 8px">'+(last?"Zuletzt abgeglichen: "+esc(new Date(+last).toLocaleString("de-CH")):"Noch nie abgeglichen.")+'</p>'
   +'<button type="button" class="chip" id="sy-x">Schliessen</button></div>';
  const q=s=>ov.querySelector(s),msg=t=>q("#sy-msg").textContent=t;
  q("#sy-x").onclick=()=>ov.remove();ov.onclick=e=>{if(e.target===ov)ov.remove()};
  q("#sy-out").onclick=async()=>{const txt=JSON.stringify(pack()),name="kompass-abgleich-"+new Date().toISOString().slice(0,10)+".json",file=new File([txt],name,{type:"application/json"});
   try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:"Unser Kompass – Abgleich"});msg("✓ Gesendet.");return}}catch(e){if(e&&e.name==="AbortError")return}
   const a=document.createElement("a");a.href=URL.createObjectURL(file);a.download=name;document.body.appendChild(a);a.click();a.remove();msg("✓ Datei «"+name+"» gespeichert – schickt sie dem anderen Gerät.")};
  q("#sy-in").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const pk=JSON.parse(await f.text());if(!pk||pk.app!=="kompass"||!pk.d)throw 0;const n=merge(pk);localStorage.setItem(P+"sync-last",String(Date.now()));msg("✓ "+n+" Bereiche ergänzt. Seite wird neu geladen …");setTimeout(()=>location.reload(),900)}catch(x){msg("Das ist keine gültige Abgleich-Datei.")}};
  document.body.appendChild(ov)}
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 function init(){const t=document.querySelector(".tools");if(t&&!document.getElementById("syncbtn")){const b=document.createElement("button");b.className="chip";b.id="syncbtn";b.type="button";b.textContent="🔄 Abgleich";b.onclick=dialog;t.insertBefore(b,t.firstChild)}}
 init();window.addEventListener("load",init);setTimeout(init,500);window.KOMPASS_SYNC={pack,merge,dialog};
})();
