// Hintergrund: eigenes Bild oder Farbverlauf hinter der ganzen Seite – gespeichert nur auf diesem Gerät
(function(){
 const K="events-wangen-bg",h=document.documentElement;
 const PRE=[["Aare","linear-gradient(135deg,#0a5b63,#2f80c7)"],["Sonnenuntergang","linear-gradient(135deg,#ff9a56,#ff4e7e 55%,#6a3fb5)"],["Wald","linear-gradient(160deg,#134e2a,#5aa469)"],["Berge","linear-gradient(180deg,#8fb4d9,#dfe9f3 60%,#fff)"],["Nacht","linear-gradient(160deg,#0b1026,#2a2a6b)"],["Sand","linear-gradient(135deg,#f6d6a8,#f1a97a)"]];
 const ld=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return{}}};
 const sv=o=>{try{localStorage.setItem(K,JSON.stringify(o));return true}catch(e){alert("Speicher voll – bitte ein kleineres Bild wählen.");return false}};
 const st=document.createElement("style");st.textContent=`
 html.hasbg{background:var(--bg)}html.hasbg body{background:transparent!important}
 html.hasbg body::before{content:"";position:fixed;inset:0;z-index:-1;background:linear-gradient(rgba(var(--ovc),var(--ova)),rgba(var(--ovc),var(--ova))),var(--bgimg) center/cover no-repeat}
 html{--ovc:255,255,255}html[data-skin=nacht]{--ovc:0,0,0}`;document.head.appendChild(st);
 function apply(){const o=ld();if(!o.img&&!o.g){h.classList.remove("hasbg");h.style.removeProperty("--bgimg");return}
  h.classList.add("hasbg");h.style.setProperty("--bgimg",o.img?"url("+o.img+")":o.g);h.style.setProperty("--ova",String((o.a==null?20:o.a)/100))}
 async function prep(file){const bm=await (window.createImageBitmap?createImageBitmap(file):new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=URL.createObjectURL(file)}));
  const sc=Math.min(1,1600/Math.max(bm.width,bm.height)),cv=document.createElement("canvas");cv.width=Math.round(bm.width*sc);cv.height=Math.round(bm.height*sc);cv.getContext("2d").drawImage(bm,0,0,cv.width,cv.height);return cv.toDataURL("image/jpeg",.78)}
 function dialog(){const ov=document.createElement("div");ov.style.cssText="position:fixed;inset:0;background:#0009;z-index:9999;display:flex;align-items:center;justify-content:center;padding:12px";
  const draw=()=>{const o=ld();ov.innerHTML='<div style="background:var(--card);color:var(--ink);border-radius:18px;max-width:460px;width:100%;max-height:92vh;overflow:auto;padding:16px;box-shadow:0 10px 40px #0006"><h3 style="margin:0 0 4px">🖼️ Hintergrund</h3><p class="ss" style="margin:0 0 10px">Ein Bild oder ein Farbverlauf hinter der ganzen Seite. Gilt nur für dich auf diesem Gerät.</p>'
   +'<div class="wlk" style="margin:0 0 10px"><label class="chip on" style="cursor:pointer;margin:0">📷 Eigenes Bild wählen<input id="bg-f" type="file" accept="image/*" style="display:none"></label><button type="button" class="chip" id="bg-none">✕ Kein Hintergrund</button></div>'
   +'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">'+PRE.map((p,i)=>'<button type="button" data-p="'+i+'" style="height:64px;border-radius:12px;border:3px solid '+(o.g===p[1]&&!o.img?"var(--aare)":"transparent")+';background:'+p[1]+';color:#fff;font:600 13px inherit;text-shadow:0 1px 3px #0008;cursor:pointer">'+p[0]+'</button>').join("")+'</div>'
   +'<label style="display:block;margin:14px 0 4px;font-size:13px">Aufhellen / Abdunkeln für bessere Lesbarkeit: <b id="bg-v">'+(o.a==null?20:o.a)+'%</b></label><input id="bg-a" type="range" min="0" max="80" value="'+(o.a==null?20:o.a)+'" style="width:100%">'
   +'<div class="wlk"><button type="button" class="chip on" id="bg-ok">Fertig</button></div></div>';
   ov.querySelector("#bg-f").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const u=await prep(f);if(sv(Object.assign(ld(),{img:u,g:""}))){apply();draw()}}catch(x){alert("Das Bild konnte nicht gelesen werden.")}};
   ov.querySelector("#bg-none").onclick=()=>{localStorage.removeItem(K);apply();draw()};
   ov.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{sv(Object.assign(ld(),{img:"",g:PRE[+b.dataset.p][1]}));apply();draw()});
   const r=ov.querySelector("#bg-a");r.oninput=()=>{ov.querySelector("#bg-v").textContent=r.value+"%";const o2=ld();o2.a=+r.value;sv(o2);apply()};
   ov.querySelector("#bg-ok").onclick=()=>ov.remove()};
  ov.onclick=e=>{if(e.target===ov)ov.remove()};document.body.appendChild(ov);draw()}
 function init(){const t=document.querySelector(".tools");if(t&&!document.getElementById("bgbtn")){const b=document.createElement("button");b.className="chip";b.id="bgbtn";b.type="button";b.textContent="🖼️ Hintergrund";b.onclick=dialog;const sk=document.getElementById("skin");sk&&sk.nextSibling?t.insertBefore(b,sk.nextSibling):t.appendChild(b)}}
 apply();if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
