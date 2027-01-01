// Reihenfolge ändern: Element lange gedrückt halten (Handy) bzw. gedrückt halten und ziehen (Maus), an die neue Stelle loslassen.
(function(){
 const css=document.createElement("style");css.textContent=`.kitem{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}.kdrag{position:relative;z-index:9999;opacity:.92;box-shadow:0 10px 28px #0006;background:var(--card,#fff);border-radius:12px;pointer-events:none;transition:none}.ktgt{outline:2px dashed var(--aare,#0e7c86);outline-offset:2px;border-radius:12px}`;document.head.appendChild(css);
 let act=false;document.addEventListener("touchmove",e=>{if(act)e.preventDefault()},{passive:false});
 function bind(items,keyOf,done){
  items.forEach(el=>{if(el._kr)return;el._kr=1;el.classList.add("kitem");let t=null,sx=0,sy=0,on=false,tgt=null;
   const clear=()=>{clearTimeout(t);t=null};
   const move=e=>{if(!on){if(t&&(Math.abs(e.clientX-sx)>10||Math.abs(e.clientY-sy)>10))clear();return}
    el.style.transform="translate("+(e.clientX-sx)+"px,"+(e.clientY-sy)+"px)";
    const u=document.elementFromPoint(e.clientX,e.clientY),n=u&&items.find(x=>x!==el&&x.contains(u));if(tgt&&tgt!==n)tgt.classList.remove("ktgt");tgt=n||null;if(tgt)tgt.classList.add("ktgt")};
   const up=()=>{window.removeEventListener("pointermove",move);window.removeEventListener("pointerup",up);window.removeEventListener("pointercancel",up);clear();
    if(!on)return;on=false;act=false;el.classList.remove("kdrag");el.style.transform="";if(tgt)tgt.classList.remove("ktgt");
    const keys=items.map(keyOf),k=keyOf(el);const stop=e=>{e.stopPropagation();e.preventDefault()};window.addEventListener("click",stop,{capture:true,once:true});setTimeout(()=>window.removeEventListener("click",stop,true),400);
    if(tgt){const i=items.indexOf(el),j=items.indexOf(tgt);const rest=keys.filter(x=>x!==k);const at=rest.indexOf(keyOf(tgt));rest.splice(i<j?at+1:at,0,k);tgt=null;done(rest)}};
   el.addEventListener("pointerdown",e=>{if(e.button>0||e.target.closest("input,select,textarea,a,.mvb,[data-x],[data-del],[data-use],[data-ke],.lfav"))return;sx=e.clientX;sy=e.clientY;clear();
    window.addEventListener("pointermove",move);window.addEventListener("pointerup",up);window.addEventListener("pointercancel",up);
    t=setTimeout(()=>{t=null;on=true;act=true;el.classList.add("kdrag");try{navigator.vibrate&&navigator.vibrate(15)}catch(x){}},380)});
   el.addEventListener("contextmenu",e=>{if(t||on)e.preventDefault()})})}
 window.KREIHE={bind};
})();
