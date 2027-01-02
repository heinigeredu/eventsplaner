// Läden & Karten: Lieblingsläden (Website, Aktionen, Tochterfirmen) und Kundenkarten zum schnellen Vorzeigen an der Kasse.
// Kartennummern und Fotos bleiben NUR in diesem Browser (localStorage) – nichts geht ins Internet, nichts liegt im GitHub-Code.
(function(){
 const K="events-wangen-laeden",KC="events-wangen-karten",KV="events-wangen-karten-sicht";
 const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 const ld=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
 let quotaWarned=false;const sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){if(!quotaWarned){quotaWarned=true;alert("Speicher voll – bitte ein Foto löschen oder kleiner wählen.")}return false}};
 const G=q=>"https://www.google.com/search?q="+encodeURIComponent(q);
 // [id, Name, Emoji, Webadresse, Aktionen-Adresse, Kartenname]
 const DEF=[
  ["coop","Coop","🟥","https://www.coop.ch","https://www.coop.ch/de/aktionen.html","Supercard","Lebensmittel & Alltag","#e10a17"],
  ["migros","Migros","🟧","https://www.migros.ch","https://www.migros.ch/de/angebote","Cumulus","Lebensmittel & Alltag","#ff6600"],
  ["lidl","Lidl","🟦","https://www.lidl.ch","","Lidl Plus","Lebensmittel & Alltag","#0050aa"],
  ["mueller","Müller","🧸","https://www.mueller.ch","","Müller Card","Lebensmittel & Alltag","#e8590c"],
  ["dosenbach","Dosenbach","👟","https://www.dosenbach.ch","","Dosenbach Karte","Mode & Sport","#d1001c"],
  ["mediamarkt","MediaMarkt","📺","https://www.mediamarkt.ch","","MediaMarkt Club","Elektronik","#cc0000"],
  ["interdiscount","Interdiscount","🔌","https://www.interdiscount.ch","","Interdiscount Karte","Elektronik","#d9001b"],
  ["fust","Fust","🔧","https://www.fust.ch","","Fust Karte","Elektronik","#b3001b"],
  ["digitec","Digitec","🖥️","https://www.digitec.ch","","Digitec Galaxus","Elektronik","#2b2b2b"],
  ["brack","Brack.ch","📦","https://www.brack.ch","","Brack Karte","Elektronik","#e87500"],
  ["decathlon","Decathlon","🚴","https://www.decathlon.ch","","Decathlon Club","Mode & Sport","#0082c3"],
  ["newyorker","New Yorker","👕","https://www.newyorker.de/ch/","","New Yorker Karte","Mode & Sport","#1a1a1a"],
  ["campdavid","Camp David","⛵","https://www.campdavid.com","","Camp David Karte","Mode & Sport","#0b3a6b"],
  ["mcdonalds","McDonald's","🍟","https://www.mcdonalds.ch","","McDonald's App","Essen & Restaurants","#c8102e"],
  ["amazon","Amazon","📦","https://www.amazon.de","https://www.amazon.de/deals","Amazon","Online-Shops","#232f3e"],
  ["temu","Temu","🛍️","https://www.temu.com/ch-de","","Temu","Online-Shops","#e8650a"],
  ["wish","Wish","🎁","https://www.wish.com","","Wish","Online-Shops","#1e9fd4"],
  ["manor","Manor","🏬","https://www.manor.ch","https://www.manor.ch/de/c/aktionen","Manor Card","Lebensmittel & Alltag","#1a1a1a"],
  ["ricardo","Ricardo","🔨","https://www.ricardo.ch","","Ricardo","Kleinanzeigen","#f4a300"],
  ["post","Post","📮","https://www.post.ch","","Post-App","Tanken & Post","#ffcc00"],
  ["shell","Shell","⛽","https://www.shell.ch","","Shell ClubSmart","Tanken & Post","#dd1d21"],
  ["fielmann","Fielmann","👓","https://www.fielmann.ch","","Fielmann Kundenkarte","Optik & Gesundheit","#00a550"],
  ["linsenmax","Linsenmax","👁️","https://www.linsenmax.ch","","Linsenmax Konto","Optik & Gesundheit","#0066b3"],
  ["bayard","Bayard","📎","https://www.bayard.ch","","Bayard Kundenkarte","Lebensmittel & Alltag","#c8102e"],
  ["wingo","Wingo","📱","https://www.wingo.ch/de","","Wingo Konto","Telefon & Internet","#00a1e0"],
  ["sunrise","Sunrise","🌅","https://www.sunrise.ch","","Sunrise Konto","Telefon & Internet","#e2001a"],
  ["salt","Salt","📶","https://www.salt.ch","","Salt Konto","Telefon & Internet","#e30613"],
  ["tutti","Tutti","🏷️","https://www.tutti.ch","","Tutti","Kleinanzeigen","#7a2e8e"],
  ["anibis","Anibis","📣","https://www.anibis.ch","","Anibis","Kleinanzeigen","#1d4f9c"]];
 const SUB={coop:[["Coop Supermarkt","https://www.coop.ch","https://www.coop.ch/de/aktionen.html"],["Coop City","https://www.google.com/search?q=Coop+City+Schweiz",""],["Coop Bau+Hobby","https://www.coopbauundhobby.ch",""],["Coop Pronto","https://www.coop-pronto.ch",""],["Interdiscount","https://www.interdiscount.ch",""],["Import Parfumerie","https://www.import-parfumerie.ch",""],["Microspot","https://www.microspot.ch",""],["Coop Vitality","https://www.coopvitality.ch",""],["Betty Bossi","https://www.bettybossi.ch",""],["Coop@home","https://www.coopathome.ch",""]]};
 const CATS=[["Lebensmittel & Alltag","🛒"],["Mode & Sport","👟"],["Elektronik","📺"],["Essen & Restaurants","🍔"],["Online-Shops","📦"],["Kleinanzeigen","🏷️"],["Tanken & Post","⛽"],["Optik & Gesundheit","👓"],["Telefon & Internet","📱"],["Weitere","🏬"]];
 const st=()=>Object.assign({fav:{},hide:[],custom:[]},ld(K,{}));
 const stores=()=>{const s=st();return DEF.map(d=>({id:d[0],n:d[1],e:d[2],u:d[3],a:d[4],c:d[5],k:d[6],col:d[7]})).concat((s.custom||[]).map(c=>Object.assign({cu:1,k:"Weitere",col:"#0e7c86"},c))).filter(x=>!(s.hide||[]).includes(x.id))};
 const isFav=(s,id)=>s.fav[id]!==false;
 const cards=()=>{const c=ld(KC,[]);return Array.isArray(c)?c:[]};
 const OWN=[["wir","👫","Unsere Karten"],["beat","🧔","Beats Karten"],["daniela","👩","Danielas Karten"]];
 const ownOf=c=>c.o||"wir";
 const mine=o=>cards().filter(c=>ownOf(c)===o);
 const sicht=o=>{const v=ld(KV,{});return typeof v==="boolean"?v:v[o||"wir"]!==false};
 const setSicht=(o,b)=>{let v=ld(KV,{});if(typeof v==="boolean"){const a=v;v={wir:a,beat:a,daniela:a}}v[o]=b;sv(KV,v)};
 const LOGO=s=>{try{return "https://www.google.com/s2/favicons?sz=64&domain="+encodeURIComponent(new URL(s.u).hostname)}catch(e){return ""}};
 const tc=s=>s.col||"#0e7c86";
 const dark=c=>{const n=parseInt(String(c).replace("#",""),16);const r=(n>>16)&255,g=(n>>8)&255,b=n&255;return "#"+[r,g,b].map(x=>Math.round(x*.72).toString(16).padStart(2,"0")).join("")};
 const icon=s=>{const l=LOGO(s);return l?'<span class="lem"><img src="'+esc(l)+'" alt="" loading="lazy" onerror="this.parentNode.textContent=\''+s.e+'\'"></span>':'<span class="lem">'+esc(s.e)+'</span>'};
 const akt=s=>s.a||G("Aktionen "+s.n+" Schweiz");
 const changed=()=>window.dispatchEvent(new Event("laeden-changed"));
 // ---------- Strichcodes ----------
 const P128=["212222","222122","222221","121223","121322","131222","122213","122312","132212","221213","221312","231212","112232","122132","122231","113222","123122","123221","223211","221132","221231","213212","223112","312131","311222","321122","321221","312212","322112","322211","212123","212321","232121","111323","131123","131321","112313","132113","132311","211313","231113","231311","112133","112331","132131","113123","113321","133121","313121","211331","231131","213113","213311","213131","311123","311321","331121","312113","312311","332111","314111","221411","431111","111224","111422","121124","121421","141122","141221","112214","112412","122114","122411","142112","142211","241211","221114","413111","241112","134111","111242","121142","121241","114212","124112","124211","411212","421112","421211","212141","214121","412121","111143","111341","131141","114113","114311","411113","411311","113141","114131","311141","411131","211412","211214","211232","2331112"];
 function c128(t){const v=[104];for(const ch of t){const c=ch.charCodeAt(0)-32;if(c<0||c>95)return null;v.push(c)}let sum=104;for(let i=1;i<v.length;i++)sum+=v[i]*i;v.push(sum%103,106);
  let bits="";v.forEach(x=>{const p=P128[x];let bar=1;for(const w of p){bits+=(bar?"1":"0").repeat(+w);bar=1-bar}});return bits}
 const EL=["0001101","0011001","0010011","0111101","0100011","0110001","0101111","0111011","0110111","0001011"],EG=["0100111","0110011","0011011","0100001","0011101","0111001","0000101","0010001","0001001","0010111"],EP=["LLLLLL","LLGLGG","LLGGLG","LLGGGL","LGLLGG","LGGLLG","LGGGLL","LGLGLG","LGLGGL","LGGLGL"];
 function ean13(t){if(!/^\d{13}$/.test(t))return null;const d=[...t].map(Number);let s=0;for(let i=0;i<12;i++)s+=d[i]*(i%2?3:1);if((10-s%10)%10!==d[12])return null;
  let b="101";const par=EP[d[0]];for(let i=1;i<7;i++)b+=(par[i-1]==="L"?EL:EG)[d[i]];b+="01010";for(let i=7;i<13;i++)b+=EL[d[i]].split("").map(x=>x==="1"?"0":"1").join("");return b+"101"}
 function svgBars(bits,h){const q=10,n=bits.length;let r="",i=0;while(i<n){if(bits[i]==="1"){let j=i;while(j<n&&bits[j]==="1")j++;r+='<rect x="'+(q+i)+'" y="0" width="'+(j-i)+'" height="'+h+'"/>';i=j}else i++}
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+(n+2*q)+' '+h+'" preserveAspectRatio="none" style="width:100%;height:'+Math.round(h*1.1)+'px;display:block;background:#fff" fill="#000" shape-rendering="crispEdges">'+r+'</svg>'}
 function barcodeSvg(c,h){if(c.t==="foto"||!c.num)return"";const n=String(c.num).replace(/\s+/g,"");const bits=c.t==="ean13"?ean13(n):c128(c.num.trim());return bits?svgBars(bits,h||130):""}
 // ---------- Dialoge ----------
 function modal(html){const ov=document.createElement("div");ov.style.cssText="position:fixed;inset:0;background:#0009;z-index:9998;display:flex;align-items:center;justify-content:center;padding:12px";
  ov.innerHTML='<div class="ladbox">'+html+'</div>';document.body.appendChild(ov);const close=()=>ov.remove();ov.addEventListener("click",e=>{if(e.target===ov)close()});return{ov,close,q:s=>ov.querySelector(s),qa:s=>ov.querySelectorAll(s)}}
 function subDialog(s){const L=SUB[s.id]||[];const m=modal('<h3 style="margin:0 0 4px">'+esc(s.e)+' '+esc(s.n)+' – Tochterfirmen</h3><p class="ss" style="margin:0 0 8px">Wähle, wohin du möchtest.</p>'
   +L.map((x,i)=>'<div class="lsub"><b>'+esc(x[0])+'</b><span><a class="chip" target="_blank" rel="noopener" href="'+esc(x[1])+'">Öffnen ↗</a><a class="chip" target="_blank" rel="noopener" href="'+esc(x[2]||G("Aktionen "+x[0]))+'">🏷️ Aktionen</a></span></div>').join("")
   +'<div class="wlk"><button type="button" class="chip on" id="lx">Schliessen</button></div>');m.q("#lx").onclick=m.close}
 function storeDialog(){const m=modal('<h3 style="margin:0 0 8px">＋ Laden hinzufügen</h3><label>Name</label><input id="ln" placeholder="z. B. Ikea"><label style="margin-top:6px">Webadresse</label><input id="lu" placeholder="https://…"><label style="margin-top:6px">Aktionen-Seite (freiwillig)</label><input id="la" placeholder="https://…"><label style="margin-top:6px">Bereich</label><select id="lk">'+CATS.map(c=>'<option>'+esc(c[0])+'</option>').join("")+'</select><label style="margin-top:6px">Farbe des Ladens</label><input id="lc" type="color" value="#0e7c86" style="width:70px;height:40px;padding:2px"><label style="margin-top:6px">Symbol (Emoji)</label><input id="le" value="🏬" maxlength="4" style="width:90px">'
   +'<div class="wlk"><button type="button" class="chip on" id="lok">Speichern</button><button type="button" class="chip" id="lx">Abbrechen</button></div>');
  m.q("#lx").onclick=m.close;m.q("#lok").onclick=()=>{const n=m.q("#ln").value.trim();let u=m.q("#lu").value.trim();if(!n||!u)return;if(!/^https?:\/\//i.test(u))u="https://"+u;let a=m.q("#la").value.trim();if(a&&!/^https?:\/\//i.test(a))a="https://"+a;const s=st();s.custom.push({id:"x"+Date.now().toString(36),n,u,a,e:m.q("#le").value.trim()||"🏬",c:n+" Karte",k:m.q("#lk").value,col:m.q("#lc").value});sv(K,s);m.close();changed()}}
 // Foto aufbereiten: verkleinern + Kontrast strecken, damit Codes sauber lesbar sind
 async function prepPhoto(file){const bm=await (window.createImageBitmap?createImageBitmap(file):new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=URL.createObjectURL(file)}));
  const sc=Math.min(1,1400/Math.max(bm.width,bm.height)),w=Math.round(bm.width*sc),h=Math.round(bm.height*sc),cv=document.createElement("canvas");cv.width=w;cv.height=h;const x=cv.getContext("2d");x.drawImage(bm,0,0,w,h);
  try{const d=x.getImageData(0,0,w,h),a=d.data,hist=new Array(256).fill(0);for(let i=0;i<a.length;i+=4)hist[Math.round(.299*a[i]+.587*a[i+1]+.114*a[i+2])]++;
   const tot=w*h;let lo=0,hi=255,c=0;for(let i=0;i<256;i++){c+=hist[i];if(c>tot*.02){lo=i;break}}c=0;for(let i=255;i>=0;i--){c+=hist[i];if(c>tot*.02){hi=i;break}}
   if(hi-lo>40){const k=255/(hi-lo);for(let i=0;i<a.length;i+=4){a[i]=Math.max(0,Math.min(255,(a[i]-lo)*k));a[i+1]=Math.max(0,Math.min(255,(a[i+1]-lo)*k));a[i+2]=Math.max(0,Math.min(255,(a[i+2]-lo)*k))}x.putImageData(d,0,0)}}catch(e){}
  const url=cv.toDataURL("image/jpeg",.85);let code=null;
  if(window.BarcodeDetector){try{const det=new BarcodeDetector();const r=await det.detect(cv);if(r&&r[0])code={v:r[0].rawValue,f:r[0].format}}catch(e){}}
  return{url,code}}
 function cardDialog(c,pre,owner){const isNew=!c;c=Object.assign({id:"k"+Date.now().toString(36),st:pre||"",n:"",num:"",t:"c128",img:"",o:owner||"wir"},c||{});const S=stores();
  const m=modal('<h3 style="margin:0 0 8px">'+(isNew?"＋ Karte hinzufügen":"✎ Karte bearbeiten")+'</h3><label>Laden</label><select id="ks">'+S.map(s=>'<option value="'+esc(s.id)+'"'+(s.id===c.st?" selected":"")+'>'+esc(s.e+" "+s.n)+'</option>').join("")+'<option value="">Anderer Laden …</option></select><label style="margin-top:6px">Wem gehört die Karte?</label><select id="ko">'+OWN.map(o=>'<option value="'+o[0]+'"'+(ownOf(c)===o[0]?" selected":"")+'>'+o[1]+" "+o[2]+'</option>').join("")+'</select>'
   +'<label style="margin-top:6px">Name der Karte</label><input id="kn" value="'+esc(c.n)+'" placeholder="z. B. Supercard">'
   +'<label style="margin-top:6px">Kartennummer</label><input id="knum" inputmode="numeric" value="'+esc(c.num)+'" placeholder="Nummer unter dem Strichcode">'
   +'<label style="margin-top:6px">Darstellung</label><select id="kt"><option value="c128">Strichcode (Code 128 – für die meisten Karten)</option><option value="ean13">Strichcode EAN-13 (13 Ziffern)</option><option value="foto">Nur Foto (z. B. QR-Code)</option></select>'
   +'<div class="wlk"><label class="chip" style="cursor:pointer;margin:0">📷 Karte fotografieren / Bild wählen<input id="kf" type="file" accept="image/*" capture="environment" style="display:none"></label><button type="button" class="chip" id="kp">📋 Bild einfügen</button></div>'
   +'<p class="ss" id="kmsg" style="margin:6px 0">Tipp: Foto der Kartenrückseite machen – die Nummer wird, wenn dein Gerät es kann, automatisch gelesen. Bilder aus dem Internet: speichern und hier wählen oder kopieren und «Bild einfügen».</p>'
   +'<div id="kprev">'+(c.img?'<img src="'+c.img+'" style="max-width:100%;max-height:160px;border-radius:10px">':'')+'</div>'
   +'<div class="wlk"><button type="button" class="chip on" id="kok">Speichern</button>'+(isNew?"":'<button type="button" class="chip" id="kdel">🗑 Löschen</button>')+'<button type="button" class="chip" id="kx">Abbrechen</button></div>');
  m.q("#kt").value=c.t;let img=c.img;
  const fill=()=>{const sid=m.q("#ks").value,s=S.find(x=>x.id===sid);if(s&&!m.q("#kn").value.trim())m.q("#kn").value=s.c||s.n};fill();m.q("#ks").onchange=()=>{m.q("#kn").value="";fill()};
  const got=async f=>{if(!f)return;m.q("#kmsg").textContent="Bild wird aufbereitet …";try{const r=await prepPhoto(f);img=r.url;m.q("#kprev").innerHTML='<img src="'+img+'" style="max-width:100%;max-height:160px;border-radius:10px">';
    if(r.code){const v=r.code.v;if(/^\d{13}$/.test(v)&&r.code.f==="ean_13"){m.q("#knum").value=v;m.q("#kt").value="ean13"}else if(r.code.f==="code_128"||r.code.f==="code_39"||/^[\x20-\x7e]+$/.test(v)&&r.code.f!=="qr_code"){m.q("#knum").value=v;m.q("#kt").value="c128"}else{m.q("#kt").value="foto";if(!m.q("#knum").value)m.q("#knum").value=""}
     m.q("#kmsg").textContent="✓ Code gelesen: "+v.slice(0,40)+(r.code.f==="qr_code"?" (QR-Code – bleibt als Foto gespeichert)":"")}else m.q("#kmsg").textContent="Foto gespeichert. Den Code konnte ich nicht automatisch lesen – gib die Nummer von Hand ein oder wähle «Nur Foto»."}catch(e){m.q("#kmsg").textContent="Das Bild konnte nicht gelesen werden."}};
  m.q("#kf").onchange=e=>got(e.target.files[0]);
  const pasteH=e=>{const it=[...(e.clipboardData||{}).items||[]].find(x=>x.type.startsWith("image/"));if(it){got(it.getAsFile());e.preventDefault()}};document.addEventListener("paste",pasteH);
  const done=()=>{document.removeEventListener("paste",pasteH);m.close()};
  m.ov.addEventListener("click",e=>{if(e.target===m.ov)document.removeEventListener("paste",pasteH)});
  m.q("#kp").onclick=async()=>{try{const it=await navigator.clipboard.read();for(const x of it){const t=x.types.find(y=>y.startsWith("image/"));if(t){got(new File([await x.getType(t)],"c.png",{type:t}));return}}m.q("#kmsg").textContent="In der Zwischenablage ist kein Bild. Tipp: Bild lange drücken → Kopieren."}catch(e){m.q("#kmsg").textContent="Einfügen wird hier nicht erlaubt – drücke Strg+V (oder wähle das Bild über die Schaltfläche)."}};
  m.q("#kx").onclick=done;const dl=m.q("#kdel");if(dl)dl.onclick=()=>{if(confirm("Diese Karte löschen?")){sv(KC,cards().filter(x=>x.id!==c.id));done();changed()}};
  m.q("#kok").onclick=()=>{const n=m.q("#kn").value.trim(),num=m.q("#knum").value.trim(),t=m.q("#kt").value;if(!n)return;if(t!=="foto"&&!num){m.q("#kmsg").textContent="Bitte eine Nummer eingeben oder «Nur Foto» wählen.";return}
   if(t==="ean13"&&!ean13(num.replace(/\s+/g,""))){m.q("#kmsg").textContent="Diese Nummer ist kein gültiger EAN-13-Code – nimm «Code 128».";return}
   if(t==="c128"&&!c128(num)){m.q("#kmsg").textContent="Die Nummer enthält Zeichen, die ein Strichcode nicht kann.";return}
   if(t==="foto"&&!img){m.q("#kmsg").textContent="Für «Nur Foto» bitte ein Bild wählen.";return}
   const nc=Object.assign(c,{st:m.q("#ks").value,n,num,t,img,o:m.q("#ko").value}),all=cards().filter(x=>x.id!==c.id);all.push(nc);if(sv(KC,all)){done();changed()}}}
 // ---------- Karte an der Kasse zeigen ----------
 let wl=null;
 async function showCard(id){const c=cards().find(x=>x.id===id);if(!c)return;const s=stores().find(x=>x.id===c.st),bc=barcodeSvg(c,150);
  const ov=document.createElement("div");ov.style.cssText="position:fixed;inset:0;background:#fff;color:#111;z-index:10000;overflow:auto;padding:14px;display:flex;flex-direction:column;align-items:center;gap:12px";
  ov.innerHTML='<div style="width:100%;max-width:560px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:22px">'+esc((s?s.e+" ":"")+c.n)+'</b></div>'
   +(bc?'<div style="margin-top:14px;padding:12px;border:1px solid #ccc;border-radius:14px">'+bc+'<div style="text-align:center;font:600 22px/1.4 monospace;letter-spacing:2px;margin-top:6px;word-break:break-all">'+esc(c.num)+'</div></div>':'')
   +(c.img?'<img src="'+c.img+'" style="width:100%;margin-top:14px;border-radius:14px;border:1px solid #ccc">':'')
   +'<p style="color:#666;font-size:13px;text-align:center">Bildschirm bleibt an. Für besseres Scannen die Helligkeit erhöhen.</p><div style="height:110px"></div></div><button type="button" id="cl" style="position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 28px);z-index:2;font-size:20px;font-weight:700;padding:16px 34px;border-radius:999px;border:0;background:#111;color:#fff;box-shadow:0 6px 22px #0006">✕ Schliessen</button>';
  document.body.appendChild(ov);const close=()=>{ov.remove();try{wl&&wl.release()}catch(e){}wl=null};ov.querySelector("#cl").onclick=close;ov.addEventListener("keydown",e=>{if(e.key==="Escape")close()});
  try{if(navigator.wakeLock)wl=await navigator.wakeLock.request("screen")}catch(e){}}
 // ---------- Darstellung ----------
 function tile(s,fav){const sub=SUB[s.id];return '<div class="ltile" style="background:linear-gradient(135deg,'+tc(s)+','+dark(tc(s))+')"><div class="lt1">'+icon(s)+'<b>'+esc(s.n)+'</b><button type="button" class="lfav" data-f="'+esc(s.id)+'" title="Favorit">'+(fav?"⭐":"☆")+'</button></div>'
  +'<div class="wlk" style="margin-top:6px"><a class="chip" target="_blank" rel="noopener" href="'+esc(s.u)+'">Öffnen ↗</a><a class="chip" target="_blank" rel="noopener" href="'+esc(akt(s))+'">🏷️ Aktionen</a>'+(sub?'<button type="button" class="chip" data-sub="'+esc(s.id)+'">▾ Töchter</button>':'')+'<button type="button" class="chip" data-c="'+esc(s.id)+'">💳 Karte +</button><button type="button" class="chip lrm" data-rm="'+esc(s.id)+'" title="Ausblenden">✕</button></div></div>'}
 function cardBtns(S,edit,o){const C=mine(o);if(!C.length)return '<p class="ss">Noch keine Karte gespeichert.</p>';
  return '<div class="lcards" data-o="'+esc(o||"wir")+'">'+C.map(c=>{const s=S.find(x=>x.id===c.st);return '<div class="lcard"><button type="button" class="lcb" data-k="'+esc(c.id)+'" style="background:'+(c.img&&c.t==="foto"?'linear-gradient(#0006,#000a),url('+c.img+') center/cover':'linear-gradient(135deg,'+(s?tc(s):"#c2410c")+','+dark(s?tc(s):"#c2410c")+')')+'"><span>'+esc(s?s.e:"💳")+'</span><b>'+esc(c.n)+'</b><small>'+(c.t==="foto"?"Foto":"Code")+'</small></button>'+(edit?'<button type="button" class="chip" data-ke="'+esc(c.id)+'">✎</button>':'')+'</div>'}).join("")+'</div>'}
 function bind(el,S){
  el.querySelectorAll(".lcards[data-o]").forEach(ct=>{if(!window.KREIHE)return;const it=[...ct.querySelectorAll(".lcard")];KREIHE.bind(it,x=>x.querySelector("[data-k]").dataset.k,ids=>{const all=cards(),ow=ct.dataset.o;const m=ids.map(id=>all.find(c=>c.id===id)).filter(Boolean);sv(KC,all.filter(c=>ownOf(c)!==ow).concat(m));changed()})});
  el.querySelectorAll("[data-sub]").forEach(b=>b.onclick=()=>subDialog(S.find(x=>x.id===b.dataset.sub)));
  el.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>cardDialog(null,b.dataset.c));
  el.querySelectorAll("[data-addk]").forEach(b=>b.onclick=()=>cardDialog(null,"",b.dataset.addk));
  el.querySelectorAll("[data-vis]").forEach(b=>b.onclick=()=>{setSicht(b.dataset.vis,!sicht(b.dataset.vis));changed()});
  el.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>showCard(b.dataset.k));
  el.querySelectorAll("[data-ke]").forEach(b=>b.onclick=()=>cardDialog(cards().find(x=>x.id===b.dataset.ke)));
  el.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{const s=st();s.fav[b.dataset.f]=!isFav(s,b.dataset.f);sv(K,s);changed()});
  el.querySelectorAll("[data-rm]").forEach(b=>b.onclick=()=>{if(!confirm("Laden ausblenden? (Unter «Ausgeblendete zurückholen» wieder einblendbar)"))return;const s=st();s.hide=(s.hide||[]).concat(b.dataset.rm);sv(K,s);changed()});
  const as=el.querySelector("[data-adds]");if(as)as.onclick=storeDialog;
  const rs=el.querySelector("[data-restore]");if(rs)rs.onclick=()=>{const s=st();s.hide=[];sv(K,s);changed()}}
 // volle Seite
 function page(el){const S=stores(),s=st(),C=cards(),open=ld("events-wangen-laeden-zu",{});
  const groups=CATS.map(c=>[c,S.filter(x=>(x.k||"Weitere")===c[0])]).filter(g=>g[1].length);
  el.innerHTML='<div class="pg ladpg">'
   +'<div class="ladnav">'+OWN.map(o=>'<a class="chip" data-go="lk-k-'+o[0]+'">'+o[1]+' '+o[2].replace(" Karten","")+' <small>'+mine(o[0]).length+'</small></a>').join("")+groups.map(g=>'<a class="chip" data-go="lk-'+esc(g[0][0])+'">'+g[0][1]+' '+esc(g[0][0])+' <small>'+g[1].length+'</small></a>').join("")+'</div>'
   +OWN.map((o,i)=>{const vis=sicht(o[0]);return '<div class="card ladhero lown-'+o[0]+'" id="lk-k-'+o[0]+'"><h2 class="pgh">'+o[1]+' '+o[2]+'</h2>'+(i===0?'<p class="ss" style="margin:0 0 8px">Antippen = Karte gross an der Kasse zeigen. 🔒 Nummern und Fotos bleiben nur auf diesem Gerät – nicht im Internet und nicht bei GitHub. Jeder Bereich ist getrennt: «Unsere» für gemeinsame Karten, dazu je ein eigener Bereich für Beat und Daniela.</p>':'')
   +'<div class="wlk" style="margin:0 0 8px"><button type="button" class="chip on" data-addk="'+o[0]+'">＋ Karte hinzufügen</button><button type="button" class="chip" data-vis="'+o[0]+'">'+(vis?"🙈 ausblenden":"👁 einblenden")+'</button></div>'+(vis?cardBtns(S,true,o[0]):'<p class="ss">Karten sind ausgeblendet.</p>')+'</div>'}).join("")
   +'<div class="card"><h2 class="pgh">🛍️ Läden</h2><div class="wlk" style="margin:0 0 6px"><button type="button" class="chip on" data-adds="1">＋ Laden hinzufügen</button>'+((s.hide||[]).length?'<button type="button" class="chip" data-restore="1">↺ Ausgeblendete zurückholen ('+s.hide.length+')</button>':'')+'</div>'
   +'<p class="ss" style="margin:0 0 8px">⭐ = Favorit (erscheint auf der Startseite) · 🏷️ Aktionen = Angebotsseite oder Suche danach · 💳 Karte + = Karte zu diesem Laden speichern.</p>'
   +groups.map(g=>'<details class="ladcat" id="lk-'+esc(g[0][0])+'" data-cat="'+esc(g[0][0])+'"'+(open[g[0][0]]?"":" open")+'><summary><span>'+g[0][1]+'</span> <b>'+esc(g[0][0])+'</b> <small>'+g[1].length+'</small></summary><div class="ltiles">'+g[1].map(x=>tile(x,isFav(s,x.id))).join("")+'</div></details>').join("")+'</div></div>';
  el.querySelectorAll("details.ladcat").forEach(d=>d.addEventListener("toggle",()=>{const o=ld("events-wangen-laeden-zu",{});if(d.open)delete o[d.dataset.cat];else o[d.dataset.cat]=1;sv("events-wangen-laeden-zu",o)}));
  el.querySelectorAll("[data-go]").forEach(a=>a.onclick=()=>{const t=el.querySelector("#"+CSS.escape(a.dataset.go));if(t){if(t.tagName==="DETAILS")t.open=true;t.scrollIntoView({behavior:"smooth",block:"start"})}});
  bind(el,S)}
 // Modul für die Startseite
 function mini(el){if(!el)return;const S=stores();
  el.innerHTML='<div class="ladmod"><div class="lmh">Karten an der Kasse</div>'+OWN.map(o=>{const vis=sicht(o[0]);return '<div class="lmo"><span class="lmcn">'+o[1]+' '+o[2]+'</span>'+(vis?cardBtns(S,false,o[0]):'<p class="ss" style="margin:4px 0">ausgeblendet.</p>')
   +'<div class="wlk" style="margin:4px 0 8px"><button type="button" class="chip" data-addk="'+o[0]+'">＋ Karte</button><button type="button" class="chip" data-vis="'+o[0]+'">'+(vis?"🙈 ausblenden":"👁 einblenden")+'</button></div></div>'}).join("")
   +'<div class="wlk" style="margin-top:10px"><a class="chip on" href="#laeden">Alle Läden →</a></div></div>';
  bind(el,S)}
 const root=document.getElementById("pg-laeden");
 const redraw=()=>{if(root&&!root.hidden)page(root);const m=document.getElementById("sw-laeden");if(m)mini(m)};
 window.addEventListener("laeden-changed",redraw);
 window.addEventListener("seite",e=>{if(e.detail==="laeden"&&root)page(root)});
 const css=document.createElement("style");css.textContent=`
 .ladbox{background:var(--card);color:var(--ink);border-radius:18px;max-width:480px;width:100%;max-height:92vh;overflow:auto;padding:16px;box-shadow:0 10px 40px #0006}
 .ladbox input,.ladbox select{width:100%;padding:9px;border:1px solid var(--line);border-radius:10px;font:inherit}.ladbox label{display:block;font-size:12px;color:var(--mut);font-weight:600;margin-bottom:3px}
 .lsub{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--line)}.lsub span{display:flex;gap:6px;flex-wrap:wrap}.lsub a.chip{text-decoration:none;font-size:13px;padding:5px 10px}
 .ltiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}
 .ltile{border:1px solid var(--line);border-left:5px solid #c2410c;border-radius:14px;padding:10px;background:var(--bg)}.lt1{display:flex;align-items:center;gap:8px}.lt1 b{flex:1;font-size:16px}.lem{font-size:26px}
 .lfav{border:0;background:transparent;font-size:20px;cursor:pointer}.ltile .wlk a.chip,.ltile .wlk .chip{text-decoration:none;font-size:13px;padding:5px 10px}.lrm{opacity:.6}
 .lcards{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.lcard{display:flex;gap:4px;align-items:stretch}
 .lcb{flex:1;display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;padding:10px 12px;border-radius:14px;border:0;color:#fff;background:linear-gradient(135deg,#c2410c,#ea580c 60%,#f59e0b);font:inherit;cursor:pointer;box-shadow:0 3px 10px #c2410c44}.lcb span{font-size:22px}.lcb b{font-size:15px}.lcb small{opacity:.85}
 .ladhero{background:linear-gradient(135deg,var(--card),#fff4e5)}html[data-skin=nacht] .ladhero{background:var(--card)}
 .ladmod .lmh{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#c2410c;margin:2px 0 6px}
 .lfav2{display:flex;flex-wrap:wrap;gap:6px}.lf2{display:inline-flex;align-items:center;border:1px solid var(--line);border-radius:999px;background:var(--bg);overflow:hidden}.lf2 a,.lf2 button{padding:6px 10px;text-decoration:none;color:var(--ink);font:inherit;font-size:14px;font-weight:600;border:0;background:transparent;cursor:pointer}.lf2 a:first-child{padding-right:6px}.lf2 button,.lf2 a+button,.lf2 button+a{border-left:1px solid var(--line)}

 .ladnav{display:flex;gap:6px;overflow-x:auto;padding:2px 0 10px;position:sticky;top:0;z-index:4;background:var(--bg)}.ladnav a.chip{cursor:pointer;text-decoration:none;white-space:nowrap}.ladnav small{opacity:.7}
 details.ladcat{border-top:1px solid var(--line);padding:8px 0}details.ladcat>summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:8px;font-size:16px;padding:4px 0}details.ladcat>summary::-webkit-details-marker{display:none}details.ladcat>summary::after{content:"▾";margin-left:auto;color:var(--mut);transition:transform .2s}details.ladcat:not([open])>summary::after{transform:rotate(-90deg)}
 details.ladcat>summary span{font-size:22px}details.ladcat>summary small{background:var(--bg);border:1px solid var(--line);border-radius:999px;padding:0 8px;color:var(--mut)}details.ladcat .ltiles{margin-top:8px}
 .lmo{margin:0 0 6px;padding-bottom:6px;border-bottom:1px dashed var(--line)}.lmc{margin:0 0 8px}.lmcn{display:block;font-size:12px;color:var(--mut);font-weight:700;margin-bottom:3px}

 .ltile{border:0!important;color:#fff;box-shadow:0 3px 10px #0003}.ltile .lt1 b{color:#fff}.ltile .chip{background:#ffffff26!important;color:#fff!important;border:1px solid #ffffff55!important}.ltile .chip.lrm{opacity:.8}.ltile .lfav{filter:drop-shadow(0 1px 2px #0006)}
 .lcard>.chip{align-self:center;padding:8px 10px;min-width:0}
 .lem img{width:32px;height:32px;border-radius:8px;background:#fff;padding:3px;object-fit:contain;display:block}.lem{display:inline-flex;min-width:32px;justify-content:center}
 `;document.head.appendChild(css);
 window.LAEDEN={mini,page,showCard};
})();
