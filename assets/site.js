// Lógica común de la web (español en / e inglés en /en/).
// Lee las listas de data/listas.js y la cronología de data/feed.json.
{
const ROOT=new URL("../",document.currentScript.src); // raíz de la web, sirve igual desde / que desde /en/
const EN=document.documentElement.lang==="en";

// Textos que genera el script, en los dos idiomas
const TX=EN?{
  src:{tab:"El Tablero Político",iga:"IGADI",x:"X",fc:"Fundación Carolina",med:"In the media",aca:"Academia"},
  cong:"Conference",more:"See more",years:"Choose year",all:"All",nodate:"[date missing]",
  months:["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sept","Oct","Nov","Dec"],
  langs:{es:"in Spanish",gl:"in Galician",pt:"in Portuguese"},
  countries:{es:"Spain",ar:"Argentina",uy:"Uruguay",br:"Brazil",pe:"Peru",co:"Colombia",ve:"Venezuela",cr:"Costa Rica",in:"India",eu:"European Union",jp:"Japan",bo:"Bolivia"}
}:{
  src:{tab:"El Tablero Político",iga:"IGADI",x:"X",fc:"Fundación Carolina",med:"En medios",aca:"Academia"},
  cong:"Congreso",more:"Ver más",years:"Elegir año",all:"Todos",nodate:"[falta la fecha]",
  months:["ene.","feb.","mar.","abr.","mayo","jun.","jul.","ago.","sept.","oct.","nov.","dic."],
  langs:{},
  countries:{es:"España",ar:"Argentina",uy:"Uruguay",br:"Brasil",pe:"Perú",co:"Colombia",ve:"Venezuela",cr:"Costa Rica",in:"India",eu:"Unión Europea",jp:"Japón",bo:"Bolivia"}
};
// Idioma original por fuente, si la entrada no trae «l»
const LANG_DEF={tab:"es",iga:"gl",fc:"es"};

let items=FEED_RESPALDO;
const acad=ACAD,media=MEDIA,conf=CONF;

const CN=TX.countries;
const FL={
es:'<svg class="flag" role="img" viewBox="0 0 3 2" aria-label="'+CN.es+'"><rect width="3" height="2" fill="#c60b1e"/><rect y=".5" width="3" height="1" fill="#ffc400"/></svg>',
ar:'<svg class="flag" role="img" viewBox="0 0 3 2" aria-label="'+CN.ar+'"><rect width="3" height="2" fill="#74acdf"/><rect y=".667" width="3" height=".667" fill="#fff"/><circle cx="1.5" cy="1" r=".2" fill="#f6b40e"/></svg>',
uy:'<svg class="flag" role="img" viewBox="0 0 27 18" aria-label="'+CN.uy+'"><rect width="27" height="18" fill="#fff"/><g fill="#0038a8"><rect y="2" width="27" height="2"/><rect y="6" width="27" height="2"/><rect y="10" width="27" height="2"/><rect y="14" width="27" height="2"/></g><rect width="10" height="10" fill="#fff"/><circle cx="5" cy="5" r="2.6" fill="#fcd116"/></svg>',
br:'<svg class="flag" role="img" viewBox="0 0 20 14" aria-label="'+CN.br+'"><rect width="20" height="14" fill="#009c3b"/><path d="M10 1.7 18.3 7 10 12.3 1.7 7z" fill="#ffdf00"/><circle cx="10" cy="7" r="3.1" fill="#002776"/></svg>',
bo:'<svg class="flag" role="img" viewBox="0 0 3 2" aria-label="'+CN.bo+'"><rect width="3" height="2" fill="#007934"/><rect width="3" height="1.333" fill="#f9e300"/><rect width="3" height=".667" fill="#d52b1e"/></svg>',
pe:'<svg class="flag" role="img" viewBox="0 0 3 2" aria-label="'+CN.pe+'"><rect width="3" height="2" fill="#d91023"/><rect x="1" width="1" height="2" fill="#fff"/></svg>',
co:'<svg class="flag" role="img" viewBox="0 0 3 2" aria-label="'+CN.co+'"><rect width="3" height="2" fill="#ce1126"/><rect width="3" height="1.5" fill="#003893"/><rect width="3" height="1" fill="#fcd116"/></svg>',
ve:'<svg class="flag" role="img" viewBox="0 0 3 2" aria-label="'+CN.ve+'"><rect width="3" height="2" fill="#cf142b"/><rect width="3" height="1.333" fill="#00247d"/><rect width="3" height=".667" fill="#ffcc00"/><g fill="#fff">'+Array.from({length:8},(_,k)=>{const t=Math.PI*(0.15+0.7*k/7);return `<circle cx="${(1.5-0.42*Math.cos(t)).toFixed(3)}" cy="${(1.18-0.42*Math.sin(t)).toFixed(3)}" r=".045"/>`}).join("")+'</g></svg>',
cr:'<svg class="flag" role="img" viewBox="0 0 10 6" aria-label="'+CN.cr+'"><rect width="10" height="6" fill="#002b7f"/><rect y="1" width="10" height="4" fill="#fff"/><rect y="2" width="10" height="2" fill="#ce1126"/></svg>',
in:'<svg class="flag" role="img" viewBox="0 0 3 2" aria-label="'+CN.in+'"><rect width="3" height="2" fill="#138808"/><rect width="3" height="1.333" fill="#fff"/><rect width="3" height=".667" fill="#ff9933"/><circle cx="1.5" cy="1" r=".25" fill="none" stroke="#000080" stroke-width=".05"/></svg>',
eu:'<svg class="flag" role="img" viewBox="0 0 3 2" aria-label="'+CN.eu+'"><rect width="3" height="2" fill="#003399"/><g fill="#ffcc00">'+Array.from({length:12},(_,k)=>`<circle cx="${(1.5+0.6*Math.sin(k*Math.PI/6)).toFixed(3)}" cy="${(1-0.6*Math.cos(k*Math.PI/6)).toFixed(3)}" r=".07"/>`).join("")+'</g></svg>',
jp:'<svg class="flag" role="img" viewBox="0 0 3 2" aria-label="'+CN.jp+'"><rect width="3" height="2" fill="#fff"/><circle cx="1.5" cy="1" r=".6" fill="#bc002d"/></svg>'
};
const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// Campo en el idioma de la página: en inglés usa «campo_en» si existe
const g=(i,k)=>EN&&i[k+"_en"]!=null&&i[k+"_en"]!==""?i[k+"_en"]:i[k];
const fmt=(i,noY)=>{if(!i.d)return"";if(i.y)return i.d;const [Y,M,D]=i.d.split("-");const m=TX.months[+M-1];const yy=noY?"":" "+Y;return i.m||!D?m+yy:(+D)+" "+m+yy;};
const key=i=>i.y?i.d+"-01-01":i.m?i.d+"-15":(i.d||"");
const lg=i=>{if(!EN)return"";const l=i.l||LANG_DEF[i.s];return TX.langs[l]?` <span class="lg">(${TX.langs[l]})</span>`:""};
const title=i=>(i.u?`<a href="${esc(i.u)}">${esc(g(i,"t"))}</a>`:`<b>${esc(g(i,"t"))}</b>`)+lg(i);
const srcOf=i=>g(i,"o")||g(i,"j")||TX.src[i.s]||i.s;
const row=(i,withDate=true,noY=false)=>`<li>${withDate?`<time datetime="${esc(i.d)}">${esc(fmt(i,noY))}${i.d?"":`<span class="pend">${TX.nodate}</span>`}</time>`:""}<div><span class="src">${i.f?`<img class="logo" src="${esc(new URL("img/medios/"+i.f+".png",ROOT).href)}" alt="" width="20" height="20" loading="lazy" onerror="this.remove()">`:""}${esc(srcOf(i))}${i.s==="cong"&&i.c&&FL[i.c]?" "+FL[i.c]:""}</span>`+(i.s==="x"
?`<a class="tw" href="${esc(i.u)}">${esc(i.t)}</a>`
:`${title(i)}${g(i,"p")?`<small>${esc(g(i,"p"))}</small>`:""}`)+`</div></li>`;
const crow=i=>`<li><div><b>${FL[i.c]||""}${esc(g(i,"t"))}</b><small>${esc(g(i,"p"))}</small></div></li>`;
const by=a=>a.slice().sort((x,y)=>key(y).localeCompare(key(x)));
// Lista simple: 5 visibles y el resto en «Ver más»
const plain=(list,fn)=>`<ul class="idx">${list.slice(0,5).map(fn).join("")}</ul>`+(list.length>5?`<details class="more"><summary>${TX.more}</summary><ul class="idx">${list.slice(5).map(fn).join("")}</ul></details>`:"");
// Pestañas por año (Academia, Congresos y Divulgación): al pulsar un año se ven solo sus entradas
const yearSel={};
// Pestañas por año (Academia, Congresos y Divulgación) y una última, «Todos», con la lista completa.
// soloEnlazar: la lista ya viene escrita en el HTML (scripts/prerender.js); solo se conectan los botones.
const tabsByYear=(id,list,fn,soloEnlazar)=>{
const el=document.getElementById(id);
const ys=[...new Set(list.map(i=>key(i).slice(0,4)))];
if(yearSel[id]!=="todos"&&!ys.includes(yearSel[id]))yearSel[id]=ys[0];
const sel=yearSel[id];
if(!soloEnlazar)el.innerHTML=`<div class="filters years" role="group" aria-label="${TX.years}">${ys.map(y=>`<button type="button" data-y="${esc(y)}" aria-pressed="${y===sel}">${esc(y)}</button>`).join("")}<button type="button" data-y="todos" aria-pressed="${sel==="todos"}">${TX.all}</button></div>`+plain(sel==="todos"?list:list.filter(i=>key(i).startsWith(sel)),fn);
// Un solo manejador por lista (se sustituye, no se acumula), con los datos más recientes
el.onclick=e=>{const b=e.target.closest&&e.target.closest("button[data-y]");if(!b)return;yearSel[id]=b.dataset.y;tabsByYear(id,list,fn);};
};

// Pinta las cinco listas. Con soloEnlazar=true (primera carga, listas ya escritas en el HTML por el proceso diario)
// no se toca lo que se ve: así no aparece un instante la copia de respaldo de data/listas.js, que puede ser más antigua.
const render=soloEnlazar=>{
const div=by(items.filter(i=>i.s!=="med"));
const med=by(media.concat(items.filter(i=>i.s==="med")));
// Lo último: las 5 cosas más recientes de todas las secciones (divulgación, medios, academia y congresos), de más a menos reciente
const cf=conf.map(i=>({s:"cong",d:i.d,o:TX.cong,t:i.t,t_en:i.t_en,p:i.p,p_en:i.p_en,c:i.c,u:""}));
if(!soloEnlazar){
document.getElementById("list-latest").innerHTML=by(div.filter(i=>i.s!=="x").concat(med.filter(i=>i.d),acad,cf)).slice(0,5).map(i=>row(i)).join("");
document.getElementById("list-media").innerHTML=plain(med,i=>row(i));
}
tabsByYear("list-acad",by(acad),i=>row(i,true,true),soloEnlazar);
tabsByYear("list-conf",by(conf),crow,soloEnlazar);
tabsByYear("list-feed",div,i=>row(i,true,true),soloEnlazar);
};
const pre=(document.getElementById("list-latest").querySelectorAll("li")||[]).length>0;
render(pre);
// Cronología al día (data/feed.json). Si la lista escrita en el HTML ya incluye la pieza más reciente, no se repinta
// (solo se actualizan los datos de las pestañas); si no, el HTML es de un día anterior y se repinta.
fetch(new URL("data/feed.json",ROOT)).then(r=>r.ok?r.json():Promise.reject()).then(j=>{
if(!Array.isArray(j.items)||!j.items.length)return;
items=j.items;
const nueva=by(items.filter(i=>i.s!=="x"&&i.s!=="med"&&i.u))[0];
const alDia=pre&&nueva&&document.getElementById("list-feed").innerHTML.indexOf(esc(nueva.u))>=0;
render(alDia);
}).catch(()=>{});

// Menú: desplazamiento suave descontando la barra fija
const nav=document.querySelector("nav");
const setH=()=>document.documentElement.style.setProperty("--navh",(nav.offsetHeight+8)+"px");
setH();addEventListener("resize",setH);
document.querySelectorAll('nav a[href^="#"]').forEach(a=>{
  a.addEventListener("click",e=>{
    const t=document.getElementById(a.getAttribute("href").slice(1));
    if(!t)return;
    e.preventDefault();
    const y=t.tagName==="HEADER"?0:t.getBoundingClientRect().top+window.scrollY-nav.offsetHeight-8;
    window.scrollTo({top:y,behavior:"smooth"});
    try{history.replaceState(null,"",a.getAttribute("href"));}catch(_){}
  });
});

// Nombres de sección comunes a las dos páginas (la inglesa usa ids en inglés)
const SEC={top:"inicio",latest:"ultimo",publications:"academia",conferences:"congresos",analysis:"divulgacion",media:"medios",contact:"contacto"};

// Procedencia de la visita (fuente y vía), la misma que envía el evento «llegada» (ver al final).
// Se añade a las conversiones (CV, correo, abrir publicaciones…) para saber qué canal trae a gente que hace algo.
// El Worker de m.ivanlopezdiaz.com les añade además la red (red y tipo_red), como a «llegada».
function procedencia(){
  try{const v=JSON.parse(sessionStorage.getItem("umami.procedencia")||"{}");if(v.fuente)return {fuente:v.fuente,via:v.via};}catch(_){}
  return {fuente:"desconocida",via:"desconocida"};
}
const CONVERSION=/^(descarga-cv|correo|copia-correo|abre-)/;

// Visita destacada: una vez por visita y motivo envía «visita-destacada» cuando alguien
//   - lee al menos dos secciones además de la portada (motivo «lectura»),
//   - descarga el CV (motivo «cv») o
//   - pulsa o copia el correo (motivo «contacto»).
// El Worker decide si avisa por correo: solo si la red es de una universidad, un medio o un organismo público.
function leidas(){try{return JSON.parse(sessionStorage.getItem("umami.leidas")||"[]");}catch(_){return [];}}
function destacar(motivo){
  if(!(window.umami&&window.umami.track))return;
  let hechos=[];try{hechos=JSON.parse(sessionStorage.getItem("umami.destacada")||"[]");}catch(_){}
  if(hechos.indexOf(motivo)>=0)return;
  hechos.push(motivo);try{sessionStorage.setItem("umami.destacada",JSON.stringify(hechos));}catch(_){}
  window.umami.track("visita-destacada",Object.assign({motivo:motivo,secciones:leidas().join(",")||"ninguna",pagina:EN?"en":"es"},procedencia()));
}

// Estadísticas (Umami): cuenta como «eventos» las descargas del CV, los clics en el correo y en los enlaces,
// el cambio de idioma, los clics en el menú superior, los botones de año y «Ver más». El idioma de la página va como dato aparte.
document.addEventListener("click",e=>{
  const el=e.target.closest("a,button,summary");if(!el)return;
  let path=null,ttl=(el.textContent||el.title||"").trim().slice(0,120);
  if(el.tagName==="A"){
    const h=el.getAttribute("href")||"";
    if(/\.pdf$/i.test(h))path="descarga-cv";
    else if(h.indexOf("mailto:")===0)path="correo";
    else if(el.classList.contains("switch"))path="cambio-idioma";
    else if(h.charAt(0)==="#"&&el.closest("nav")){const id=h.slice(1);path="menu-"+(SEC[id]||id);}
    else if(/^https?:/i.test(h)&&el.hostname!==location.hostname)path="enlace-"+el.hostname.replace(/^www\./,"");
    if(!ttl)ttl=el.title||h;
  }else if(el.dataset&&el.dataset.y){
    const c=el.closest("section[id]");path="año-"+(c?(SEC[c.id]||c.id):"")+"-"+el.dataset.y;
  }else if(el.tagName==="SUMMARY"){
    const s2=el.closest("section[id],div.block[id]");path="ver-mas-"+(s2?(SEC[s2.id]||s2.id):"");
  }
  if(path&&window.umami&&window.umami.track){
    // «lugar»: dónde estaba el enlace (portada, contacto, medios…), para saber qué botones se usan
    const lg0=el.dataset&&el.dataset.lugar,sec0=el.closest("header[id],section[id],div.block[id],footer,nav");
    const lugar=lg0||(sec0?(sec0.id?(SEC[sec0.id]||sec0.id):sec0.tagName.toLowerCase()):"");
    const ext=CONVERSION.test(path)?procedencia():{};
    window.umami.track(path.slice(0,50),Object.assign({idioma:EN?"en":"es",texto:ttl,lugar:lugar},ext));
    if(path==="descarga-cv")destacar("cv");else if(path==="correo")destacar("contacto");
    // Además, un evento por tipo de contenido para los objetivos de Umami:
    // abre-publicacion (Academia), abre-divulgacion, abre-medio (En medios), abre-ultimo (Lo último).
    if(path.indexOf("enlace-")===0){
      const sb=el.closest("section[id],div.block[id]"),sid=sb?(SEC[sb.id]||sb.id):"";
      const tipo={academia:"abre-publicacion",divulgacion:"abre-divulgacion",medios:"abre-medio",ultimo:"abre-ultimo"}[sid];
      if(tipo)window.umami.track(tipo,Object.assign({idioma:EN?"en":"es",texto:ttl,destino:el.hostname.replace(/^www\./,"")},procedencia()));
    }
  }
},true);

// Botón «Copiar» junto al correo: copia la dirección (útil si no hay programa de correo) y lo cuenta como «copia-correo».
document.querySelectorAll("button.copy").forEach(b=>{
  const txt=b.textContent;
  b.addEventListener("click",()=>{
    const a=b.parentNode.querySelector('a[href^="mailto:"]');if(!a)return;
    const dir=a.getAttribute("href").replace(/^mailto:/,"");
    const hecho=()=>{b.textContent=b.dataset.copiado||"OK";setTimeout(()=>{b.textContent=txt},2000);};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(dir).then(hecho,()=>{});
    else{const r=document.createRange();r.selectNodeContents(a);const sl=getSelection();sl.removeAllRanges();sl.addRange(r);try{document.execCommand("copy");hecho();}catch(_){}}
    if(window.umami&&window.umami.track){window.umami.track("copia-correo",Object.assign({idioma:EN?"en":"es"},procedencia()));destacar("contacto");}
  });
});

// Menú: marca la sección que se está leyendo (aria-current y subrayado), para saber dónde se está en la página.
if("IntersectionObserver" in window){
  const enl={};document.querySelectorAll('nav ul a[href^="#"]').forEach(a=>{enl[a.getAttribute("href").slice(1)]=a;});
  const vis=new Map();
  const io2=new IntersectionObserver(es=>{
    es.forEach(x=>vis.set(x.target.id,x.isIntersecting));
    let act=null;document.querySelectorAll("main [id]").forEach(s=>{if(!act&&vis.get(s.id)&&enl[s.id])act=s.id;});
    Object.keys(enl).forEach(k=>{if(k===act)enl[k].setAttribute("aria-current","location");else enl[k].removeAttribute("aria-current");});
    // En el móvil el menú se desplaza en horizontal: deja a la vista el apartado activo
    const ul=document.querySelector("nav ul");
    if(act&&ul&&ul.scrollWidth>ul.clientWidth){const l=enl[act];ul.scrollTo({left:Math.max(0,l.offsetLeft-ul.offsetLeft-24),behavior:"smooth"});}
  },{rootMargin:"-45% 0px -50% 0px"});
  Object.keys(enl).forEach(k=>{const s=document.getElementById(k);if(s)io2.observe(s);});
}

// Umami: secciones leídas. Cuenta «lee-<sección>» cuando una sección ocupa el centro de la pantalla
// durante 10 segundos seguidos (una vez por visita). En inglés usa los mismos nombres que en español.
if("IntersectionObserver" in window){
  const tm={};
  const io=new IntersectionObserver(es=>es.forEach(x=>{
    const el=x.target,id=SEC[el.id]||el.id;
    if(x.isIntersecting){
      if(!tm[id])tm[id]=setTimeout(()=>{
        io.unobserve(el);
        if(window.umami&&window.umami.track)window.umami.track("lee-"+id,{idioma:EN?"en":"es"});
        // Secciones leídas en esta visita; con dos o más además de la portada, cuenta como visita destacada
        const ls=leidas();if(ls.indexOf(id)<0){ls.push(id);try{sessionStorage.setItem("umami.leidas",JSON.stringify(ls));}catch(_){}}
        if(ls.filter(x=>x!=="inicio").length>=2)destacar("lectura");
      },10000);
    }else{clearTimeout(tm[id]);tm[id]=null;}
  }),{rootMargin:"-40% 0px -40% 0px"});
  document.querySelectorAll("header[id],div.block[id],section[id]").forEach(s=>io.observe(s));
}

// Umami: profundidad de lectura. Cuenta «scroll-50», «scroll-75» y «scroll-100» la primera vez
// que la persona baja hasta la mitad, tres cuartos o el final de la página (una vez por visita).
(function(){
  const marks=[50,75,100],done={};let tk=false;
  function check(){
    tk=false;
    const d=document.documentElement,max=d.scrollHeight-window.innerHeight;
    const pct=max>0?Math.round((window.scrollY||d.scrollTop)/max*100):100;
    marks.forEach(m=>{
      if(!done[m]&&pct>=m-2&&window.umami&&window.umami.track){done[m]=1;window.umami.track("scroll-"+m,{idioma:EN?"en":"es"});}
    });
    if(marks.every(m=>done[m]))window.removeEventListener("scroll",onScroll);
  }
  function onScroll(){if(!tk){tk=true;requestAnimationFrame(check);}}
  window.addEventListener("scroll",onScroll,{passive:true});
})();

// Umami: de dónde llega cada visita, sin enlaces distintos. Una vez por visita (por pestaña) envía «llegada» con:
//   fuente   -> sitio de procedencia normalizado (google, x, linkedin, scholar, eltablero, igadi, uam, correo-web…, «directo» si no hay pista)
//   via      -> cómo se ha sabido: «referente» (la cabecera Referer), «app» (navegador interno de LinkedIn, Facebook, Instagram…),
//               «enlace-corto» (si entró por ivanlopezdiaz.com/x, /orcid…) o «ninguna»
//   referente-> dominio exacto de procedencia, por si la fuente sale «otro»
//   pagina   -> «es» o «en»
// El Worker de m.ivanlopezdiaz.com añade además la red desde la que se conecta (universidad, medio, administración u operador).
(function(){
  try{if(sessionStorage.getItem("umami.llegada")&&sessionStorage.getItem("umami.procedencia"))return;}catch(_){}
  const FUENTES=[
    // Apps de Android que envían «android-app://paquete» como referente
    [/^com\.linkedin\.android$/,"linkedin"],[/^com\.twitter\.android$/,"x"],[/^com\.google\.android\.gm$/,"correo-web"],
    [/^com\.google\.android\.googlequicksearchbox$/,"google"],[/^org\.telegram\./,"telegram"],[/^com\.(facebook|instagram)\./,"facebook"],
    [/(^|\.)scholar\.google\./,"scholar"],[/^google\.[a-z.]+$/,"google"],[/(^|\.)bing\.com$/,"bing"],[/duckduckgo\.com$/,"duckduckgo"],
    [/(^|\.)yahoo\./,"yahoo"],[/(^|\.)ecosia\.org$/,"ecosia"],[/(^|\.)qwant\.com$/,"qwant"],[/(^|\.)yandex\./,"yandex"],
    [/(^|\.)(x|twitter)\.com$|^t\.co$/,"x"],[/(^|\.)linkedin\.com$|^lnkd\.in$/,"linkedin"],[/(^|\.)bsky\.app$/,"bluesky"],
    [/(^|\.)facebook\.com$|^fb\.me$/,"facebook"],[/(^|\.)instagram\.com$/,"instagram"],[/(^|\.)threads\.net$/,"threads"],
    [/(^|\.)whatsapp\.com$/,"whatsapp"],[/(^|\.)telegram\.org$|^t\.me$/,"telegram"],[/(^|\.)reddit\.com$/,"reddit"],
    [/(^|\.)orcid\.org$/,"orcid"],[/(^|\.)researchgate\.net$/,"researchgate"],[/(^|\.)academia\.edu$/,"academia"],
    [/(^|\.)eltableropol\.es$/,"eltablero"],[/(^|\.)igadi\.gal$/,"igadi"],[/(^|\.)uam\.es$/,"uam"],
    [/(^|\.)(chatgpt\.com|openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com)$/,"ia"],
    [/mail\.google\.com$|outlook\.(live|office|office365)\.com$|mail\.yahoo\.|webmail|correo|mail\./,"correo-web"],
    [/(^|\.)(doi\.org|dialnet\.unirioja\.es|redalyc\.org|scielo\.|semanticscholar\.org|ssrn\.com)$/,"academico"]
  ];
  const APPS=[[/LinkedInApp/i,"linkedin"],[/FBAN|FBAV|FB_IAB/,"facebook"],[/Instagram/,"instagram"],[/Twitter|TwitterAndroid/i,"x"],
    [/Line\//,"line"],[/Telegram/i,"telegram"],[/Threads/i,"threads"],[/GSA\//,"google-app"]];
  const CORTOS=["x","linkedin","orcid","scholar","researchgate","academia","uam","correo","tablero","igadi"];
  let fuente="directo",via="ninguna",ref="";
  try{
    if(document.referrer){
      const r=new URL(document.referrer);ref=r.hostname.replace(/^www\./,"");
      if(r.hostname===location.hostname){
        const c=r.pathname.split("/")[1];
        if(CORTOS.indexOf(c)>=0){fuente=c==="tablero"?"eltablero":c;via="enlace-corto";}
        else{fuente="interno";via="referente";}
      }else{
        fuente="otro";via="referente";
        for(const [re,n] of FUENTES)if(re.test(ref)){fuente=n;break;}
      }
    }
    if(fuente==="directo"){
      const ua=navigator.userAgent||"";
      for(const [re,n] of APPS)if(re.test(ua)){fuente=n;via="app";break;}
    }
  }catch(_){}
  const datos={fuente,via,referente:ref||"ninguno",pagina:EN?"en":"es"};
  // Se guarda ya (sin esperar a Umami) para que las conversiones de esta visita lleven la procedencia
  try{sessionStorage.setItem("umami.procedencia",JSON.stringify({fuente,via}));}catch(_){}
  try{if(sessionStorage.getItem("umami.llegada"))return;}catch(_){} // visitas abiertas antes de este cambio: ya se envió «llegada»
  let n=0;
  (function enviar(){
    if(window.umami&&window.umami.track){
      window.umami.track("llegada",datos);
      try{sessionStorage.setItem("umami.llegada","1");}catch(_){}
    }else if(++n<40)setTimeout(enviar,250); // espera hasta 10 s a que cargue el script de Umami
  })();
})();
}
