/* Zugangscodes: Der Besitzer erstellt pro Person einen Code (mit Namen). Die Prüfung geschieht auf dem Gerät der Person
   (digitale Signatur, kein Server). Das ist eine Begrüssung/Erfassung, kein Schutz vor Fremden, die den Link kennen. */
(function(){
 const PUB={"kty":"EC","crv":"P-256","x":"OIh1I89Auk-JSrmBWG2pyeEO_LN6LfLRSMv2AuFI4D4","y":"rquMVCML575pbQuLlmCQLxqStrBHCdaiW1Jr_DYeL54"}, REQUIRE=false, LINK="https://heinigeredu.github.io/events-wangen/";
 const KG="events-wangen-gast",KO="events-wangen-owner",KL="events-wangen-codes";
 const enc=new TextEncoder(),dec=new TextDecoder();
 const b64u=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
 const unb=s=>{s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";return Uint8Array.from(atob(s),c=>c.charCodeAt(0))};
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 const ld=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
 async function verify(code){try{const[p,s]=code.trim().split(".");if(!p||!s)return null;const key=await crypto.subtle.importKey("jwk",PUB,{name:"ECDSA",namedCurve:"P-256"},false,["verify"]);
  const ok=await crypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},key,unb(s),enc.encode(p));return ok?dec.decode(unb(p)):null}catch(e){return null}}
 async function sign(name,priv){const key=await crypto.subtle.importKey("jwk",priv,{name:"ECDSA",namedCurve:"P-256"},false,["sign"]);
  const p=b64u(enc.encode(name));const s=await crypto.subtle.sign({name:"ECDSA",hash:"SHA-256"},key,enc.encode(p));return p+"."+b64u(s)}
 const ov=document.createElement("div");ov.style.cssText="position:fixed;inset:0;background:#000a;z-index:9999;display:none;align-items:center;justify-content:center;padding:14px";
 ov.innerHTML='<div id="acc" style="background:var(--card,#fff);color:var(--ink,#111);border-radius:18px;max-width:460px;width:100%;max-height:90vh;overflow:auto;padding:18px;box-shadow:0 10px 40px #0006"></div>';document.body.appendChild(ov);
 const box=ov.firstChild,show=h=>{box.innerHTML=h;ov.style.display="flex"},hide=()=>{ov.style.display="none"};
 const inp='width:100%;padding:10px;border:1px solid var(--line,#ccc);border-radius:10px;margin:6px 0;box-sizing:border-box;font:inherit;background:var(--bg,#fff);color:inherit';
 const btn='padding:10px 14px;border-radius:10px;border:0;background:var(--aare,#0a7a8a);color:#fff;font-weight:700;cursor:pointer;margin:4px 4px 4px 0';
 const btn2='padding:10px 14px;border-radius:10px;border:1px solid var(--line,#ccc);background:transparent;color:inherit;cursor:pointer;margin:4px 4px 4px 0';
 function main(){const g=ld(KG,null),o=localStorage.getItem(KO);
  show('<h2 style="margin:0 0 8px">🔑 Zugang</h2>'+(g?'<p>Angemeldet als <b>'+esc(g.name)+'</b>.</p><button id="a_out" style="'+btn2+'">Abmelden</button>':'<p>Hast du von mir einen Zugangscode bekommen? Hier eingeben:</p><textarea id="a_code" rows="3" placeholder="Code einfügen" style="'+inp+'"></textarea><div id="a_msg" style="color:#c0392b;min-height:20px"></div><button id="a_in" style="'+btn+'">Anmelden</button>')+
   '<hr style="margin:14px 0;border:0;border-top:1px solid var(--line,#ddd)"><button id="a_own" style="'+btn2+'">🛠 Verwalten (Besitzer)</button><button id="a_x" style="'+btn2+'">Schliessen</button>');
  box.querySelector("#a_x").onclick=hide;box.querySelector("#a_own").onclick=owner;
  const i=box.querySelector("#a_in");if(i)i.onclick=async()=>{const c=box.querySelector("#a_code").value.trim(),n=await verify(c);if(!n){box.querySelector("#a_msg").textContent="Dieser Code ist nicht gültig.";return}localStorage.setItem(KG,JSON.stringify({name:n,code:c,am:new Date().toISOString()}));hide();badge();if(window.dispatchEvent)dispatchEvent(new Event("gast"));main()};
  const out=box.querySelector("#a_out");if(out)out.onclick=()=>{localStorage.removeItem(KG);hide();badge()}}
 function owner(){const k=localStorage.getItem(KO);
  if(!k){show('<h2 style="margin:0 0 8px">🛠 Verwalten</h2><p style="font-size:14px">Füge deinen geheimen Schlüssel ein (Datei «Zugang-Schluessel-GEHEIM.txt»). Er bleibt nur auf diesem Gerät.</p><textarea id="o_key" rows="4" style="'+inp+'"></textarea><div id="o_msg" style="color:#c0392b"></div><button id="o_ok" style="'+btn+'">Freischalten</button><button id="o_b" style="'+btn2+'">Zurück</button>');
   box.querySelector("#o_b").onclick=main;box.querySelector("#o_ok").onclick=async()=>{try{const t=box.querySelector("#o_key").value;const j=JSON.parse(t.slice(t.indexOf("{"),t.lastIndexOf("}")+1));await sign("test",j);localStorage.setItem(KO,JSON.stringify(j));owner()}catch(e){box.querySelector("#o_msg").textContent="Schlüssel ungültig."}};return}
  const L=ld(KL,[]);
  show('<h2 style="margin:0 0 8px">🛠 Code für eine Person erstellen</h2><label style="font-size:13px">Name der Person</label><input id="o_n" style="'+inp+'" placeholder="z.B. Daniela"><button id="o_mk" style="'+btn+'">Code erstellen</button><div id="o_res"></div>'+
   '<h3 style="margin:14px 0 4px;font-size:15px">Erfasste Personen ('+L.length+')</h3>'+(L.length?L.map((x,i)=>'<div style="display:flex;gap:6px;align-items:center;margin:4px 0"><span style="flex:1"><b>'+esc(x.name)+'</b> <small style="opacity:.6">'+esc(x.am.slice(0,10))+'</small></span><button data-m="'+i+'" style="'+btn2+';padding:6px 9px">Nachricht</button><button data-d="'+i+'" style="'+btn2+';padding:6px 9px">✕</button></div>').join(""):'<p style="opacity:.7;font-size:14px">Noch niemand.</p>')+
   '<div style="margin-top:10px"><button id="o_off" style="'+btn2+'">Schlüssel von diesem Gerät entfernen</button><button id="o_b" style="'+btn2+'">Zurück</button></div>');
  const msg=x=>"Hallo "+x.name+"! Hier ist der Eventsplaner (Anlässe, Wanderungen, Ferien): "+LINK+"\nDein Zugangscode (oben rechts auf «🔑 Zugang» tippen und einfügen):\n"+x.code;
  const share=async t=>{try{if(navigator.share){await navigator.share({text:t});return}}catch(e){}try{await navigator.clipboard.writeText(t);alert("Nachricht kopiert.")}catch(e){window.open("https://wa.me/?text="+encodeURIComponent(t),"_blank")}};
  box.querySelector("#o_b").onclick=main;box.querySelector("#o_off").onclick=()=>{localStorage.removeItem(KO);owner()};
  box.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>share(msg(L[+b.dataset.m])));
  box.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{L.splice(+b.dataset.d,1);localStorage.setItem(KL,JSON.stringify(L));owner()});
  box.querySelector("#o_mk").onclick=async()=>{const n=box.querySelector("#o_n").value.trim();if(!n)return;const code=await sign(n,JSON.parse(k));const x={name:n,code,am:new Date().toISOString()};L.push(x);localStorage.setItem(KL,JSON.stringify(L));owner();box.querySelector("#o_res").innerHTML='<p style="margin:8px 0">✅ Code für <b>'+esc(n)+'</b> erstellt. Unten bei «Nachricht» verschicken.</p>'}}
 function badge(){const g=ld(KG,null),b=document.getElementById("accbtn");if(b)b.textContent=g?"🔑 "+g.name:"🔑 Zugang"}
 function gate(){if(!REQUIRE||ld(KG,null)||localStorage.getItem(KO))return;main()}
 function init(){const t=document.querySelector(".tools");if(!t||document.getElementById("accbtn"))return;const b=document.createElement("button");b.className="chip";b.id="accbtn";b.type="button";b.onclick=main;t.appendChild(b);badge();gate()}
 ov.addEventListener("click",e=>{if(e.target===ov&&!(REQUIRE&&!ld(KG,null)&&!localStorage.getItem(KO)))hide()});
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
 window.gastName=()=>{const g=ld(KG,null);return g?g.name:""};
})();
