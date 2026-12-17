(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
let lang=store.get("nb-lang")|| (/^fr/i.test(navigator.language||"")?"fr":"en");
if(lang!=="fr"&&lang!=="en")lang="fr";
const L=o=>typeof o==="string"?o:(o[lang]||o.en);
const ico=(id)=>`<svg width="16" height="16"><use href="#${id}"/></svg>`;

/* ---------- renderers ---------- */
function renderMarquee(){
  const items=MARQUEE.map(t=>`<span>${t}</span>`).join("");
  $("#track").innerHTML=items+items;
}
const CATS=["all","embedded","iot","ai","web"]; let cat="all";
function renderFilters(){
  $("#filters").innerHTML=CATS.map(c=>`<button class="f${c===cat?" on":""}" data-c="${c}">${I18N[lang]["f."+c]}</button>`).join("");
}
function renderGrid(){
  $("#grid").innerHTML=PROJECTS.map((p,i)=>{
    const vis=p.img?`<img src="${p.img}" alt="" loading="lazy">`:ART[p.art];
    return `<button class="card${p.big?" big":""}${cat==="all"||p.cat.includes(cat)?"":" hide"} rv" style="--d:${(i%3)*.08}s" data-id="${p.id}" aria-label="${L(p.title)}">
      <div class="vis"><span class="tag">${L(p.tag)}</span>${vis}</div>
      <div class="body"><h3>${L(p.title)}</h3><p>${L(p.short)}</p>
      <div class="techs">${p.tech.slice(0,4).map(t=>`<span>${t}</span>`).join("")}${p.tech.length>4?`<span>+${p.tech.length-4}</span>`:""}</div>
      <span class="more">${I18N[lang]["p.open"]} <svg><use href="#i-ext"/></svg></span></div></button>`}).join("");
  observe($$("#grid .rv"));
  bindTilt();
}
function itemHTML(x){
  return `<div class="it rv"><span class="when">${typeof x.when==="string"?x.when+(x.now?L(x.now):""):L(x.when)}</span><h4>${L(x.role)}</h4><div class="org">${L(x.org)}</div>
  <ul>${L(x.items).map(i=>`<li>${i}</li>`).join("")}</ul>${x.tech?`<div class="techs">${x.tech.map(t=>`<span>${t}</span>`).join("")}</div>`:""}</div>`;
}
function renderJourney(){
  $("#exp").innerHTML=EXPERIENCE.map(itemHTML).join("");
  $("#edu").innerHTML=EDUCATION.map(itemHTML).join("");
  observe($$("#exp .rv, #edu .rv"));
}
function renderSkills(){
  $("#skillGrid").innerHTML=SKILLS.map((s,i)=>`<div class="sk rv" style="--d:${i*.08}s"><div class="ic"><svg><use href="#${s.icon}"/></svg></div><h3>${I18N[lang][s.k]}</h3><div class="techs">${s.items.map(t=>`<span>${t}</span>`).join("")}</div></div>`).join("");
  $$("#skillGrid .sk").forEach(el=>el.addEventListener("pointermove",e=>{const r=el.getBoundingClientRect();el.style.setProperty("--x",(e.clientX-r.left)+"px");el.style.setProperty("--y",(e.clientY-r.top)+"px")}));
  observe($$("#skillGrid .rv"));
}
function renderCerts(){
  $("#certs").innerHTML=CERTS.map((c,i)=>`<a class="cert rv" style="--d:${i*.08}s" href="${c.url}" target="_blank" rel="noopener"><span class="seal">${c.l}</span><h3>${c.name}</h3><span class="iss">${c.issuer}</span><span class="dt">${L(c.date)}</span><span class="vf">${I18N[lang]["cert.verify"]} <svg><use href="#i-ext"/></svg></span></a>`).join("");
  observe($$("#certs .rv"));
}
function renderLangs(){
  $("#langs").innerHTML=LANGS.map(l=>`<div class="lg rv"><div><b>${L(l.n)}</b><small>${L(l.l)}</small></div><div class="dots">${[1,2,3,4,5].map(i=>`<i class="${i<=l.v?"f":""}" style="--i:${i}"></i>`).join("")}</div></div>`).join("");
  observe($$("#langs .rv"));
}

/* ---------- i18n ---------- */
function applyLang(animate){
  const run=()=>{
    document.documentElement.lang=lang;
    $$("[data-i18n]").forEach(el=>el.textContent=I18N[lang][el.dataset.i18n]);
    $$("[data-i18n-html]").forEach(el=>el.innerHTML=I18N[lang][el.dataset.i18nHtml]);
    $$(".lang button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.lang===lang));
    document.title=lang==="fr"?"Nermine Bouzidi — Systèmes embarqués, IA & logiciel":"Nermine Bouzidi — Embedded, AI & Software Engineering";
    renderFilters();renderGrid();renderJourney();renderSkills();renderCerts();renderLangs();
    if(modal.open&&current)openProject(current,true);
    startRoles();
  };
  if(animate&&!reduce){document.body.classList.add("sw");setTimeout(()=>{run();requestAnimationFrame(()=>document.body.classList.remove("sw"))},180)}else run();
}
$$(".lang button").forEach(b=>b.addEventListener("click",()=>{if(lang===b.dataset.lang)return;lang=b.dataset.lang;store.set("nb-lang",lang);applyLang(true)}));

/* ---------- theme ---------- */
$("#theme").addEventListener("click",()=>{
  const d=document.documentElement,n=d.dataset.theme==="dark"?"light":"dark";d.dataset.theme=n;store.set("nb-theme",n);
  $('meta[name="theme-color"]').content=n==="dark"?"#060a13":"#f5f7fb";initCircuit.recolor&&initCircuit.recolor();
});

/* ---------- roles typewriter ---------- */
let roleTimer;
function startRoles(){
  clearTimeout(roleTimer);const el=$("#role"),list=ROLES[lang];
  if(reduce){el.textContent=list.join(" · ");return}
  let i=0,j=0,del=false;
  (function tick(){
    const w=list[i];
    el.textContent=w.slice(0,j);
    if(!del&&j===w.length){del=true;roleTimer=setTimeout(tick,1500);return}
    if(del&&j===0){del=false;i=(i+1)%list.length}
    j+=del?-1:1;roleTimer=setTimeout(tick,del?28:62);
  })();
}

/* ---------- reveal / counters ---------- */
let io;
function observe(els){
  if(reduce||!("IntersectionObserver"in window)){els.forEach(e=>e.classList.add("in"));return}
  io=io||new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.12,rootMargin:"0px 0px -6% 0px"});
  els.forEach(e=>io.observe(e));
}
observe($$(".rv"));
const cio=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;cio.unobserve(e.target);
  const n=+e.target.dataset.count;if(reduce){e.target.textContent=n;return}
  const t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/1200);e.target.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})(t0);
}),{threshold:.6});
$$("[data-count]").forEach(e=>cio.observe(e));

/* ---------- nav / scroll ---------- */
const nav=$("#nav"),prog=$("#progress"),toTop=$("#toTop"),secs=$$("main section[id]"),links=$$(".links a");
function onScroll(){
  const y=scrollY,h=document.documentElement.scrollHeight-innerHeight;
  prog.style.transform=`scaleX(${h>0?y/h:0})`;
  nav.classList.toggle("scrolled",y>20);toTop.classList.toggle("show",y>700);
  let cur="";secs.forEach(s=>{if(s.getBoundingClientRect().top<innerHeight*.4)cur=s.id});
  links.forEach(a=>a.classList.toggle("on",a.getAttribute("href")==="#"+cur));
  [["#tl1"],["#tl2"]].forEach(([id])=>{const t=$(id),r=t.getBoundingClientRect(),p=Math.max(0,Math.min(1,(innerHeight*.6-r.top)/r.height));t.querySelector(".fill").style.height=(p*(r.height-16))+"px"});
}
addEventListener("scroll",onScroll,{passive:true});addEventListener("resize",onScroll);
toTop.addEventListener("click",()=>scrollTo({top:0}));
$("#burger").addEventListener("click",()=>$("#links").classList.toggle("open"));
links.forEach(a=>a.addEventListener("click",()=>$("#links").classList.remove("open")));
addEventListener("pointermove",e=>{document.documentElement.style.setProperty("--mx",e.clientX+"px");document.documentElement.style.setProperty("--my",e.clientY+"px")},{passive:true});

/* ---------- filters ---------- */
$("#filters").addEventListener("click",e=>{const b=e.target.closest(".f");if(!b)return;cat=b.dataset.c;renderFilters();
  $$("#grid .card").forEach((c,i)=>{const p=PROJECTS[i];c.classList.toggle("hide",!(cat==="all"||p.cat.includes(cat)));if(!c.classList.contains("hide")){c.classList.remove("in");void c.offsetWidth;c.classList.add("in")}})});

/* ---------- tilt ---------- */
function bindTilt(){
  if(reduce||!matchMedia("(hover:hover)").matches)return;
  $$("#grid .card").forEach(c=>{
    c.addEventListener("pointermove",e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`perspective(900px) rotateY(${x*5}deg) rotateX(${-y*5}deg) translateY(-6px)`});
    c.addEventListener("pointerleave",()=>c.style.transform="");
  });
}
$("#grid").addEventListener("click",e=>{const c=e.target.closest(".card");if(c)openProject(c.dataset.id)});

/* ---------- modal ---------- */
const modal=$("#modal");let current=null;
function show(item,stage,thumbs){
  stage.innerHTML=item.type==="video"?`<video src="${item.src}" poster="${item.poster||""}" controls playsinline muted loop autoplay preload="metadata"></video>`:`<img src="${item.src}" alt="">`;
}
function openProject(id,keep){
  const p=PROJECTS.find(x=>x.id===id);current=id;const T=I18N[lang];
  const g=p.gallery||[{type:"img",src:p.img||""}];
  const info=`<p class="meta">${p.year} · ${L(p.tag)}</p><h3>${L(p.title)}</h3><p>${L(p.long)}</p>
    <h4>${T["p.highlights"]}</h4><ul>${L(p.points).map(x=>`<li>${x}</li>`).join("")}</ul>
    <h4>${T["p.stack"]}</h4><div class="techs">${p.tech.map(t=>`<span>${t}</span>`).join("")}</div>
    ${p.repo?`<a class="btn primary" style="margin-top:26px" href="${p.repo}" target="_blank" rel="noopener">${T["p.repo"]}<svg><use href="#i-gh"/></svg></a>`:""}`;
  $("#info").innerHTML=info;$("#info").scrollTop=0;
  const stage=$("#stage"),th=$("#thumbs");
  if(p.art&&!p.gallery){stage.innerHTML=`<div style="width:100%;border-radius:14px;overflow:hidden;aspect-ratio:16/10">${ART[p.art]}</div>`;th.innerHTML=""}
  else{
    let idx=0;show(g[0],stage);
    th.innerHTML=g.length>1?g.map((x,i)=>`<button class="${i?"":"on"}" data-i="${i}" aria-label="${i+1}"><img src="${x.poster||x.src}" alt="">${x.type==="video"?'<span class="pl"><svg width="18" height="18"><use href="#i-play"/></svg></span>':""}</button>`).join(""):"";
    th.onclick=e=>{const b=e.target.closest("button");if(!b)return;$$("button",th).forEach(x=>x.classList.remove("on"));b.classList.add("on");show(g[+b.dataset.i],stage)};
  }
  if(!keep){modal.showModal();document.body.style.overflow="hidden"}
}
function closeModal(){modal.close()}
modal.addEventListener("close",()=>{document.body.style.overflow="";$("#stage").innerHTML="";current=null});
$("#close").addEventListener("click",closeModal);
modal.addEventListener("click",e=>{if(e.target===modal)closeModal()});

/* ---------- copy email ---------- */
$("#copy").addEventListener("click",async()=>{
  const m="bouzidinermine46@gmail.com";try{await navigator.clipboard.writeText(m)}catch(e){}
  const t=$("#toast");t.textContent=I18N[lang]["ct.copied"];t.classList.add("show");setTimeout(()=>t.classList.remove("show"),1800);
});
$("#yr").textContent=new Date().getFullYear();

/* ---------- circuit background ---------- */
function initCircuit(){
  const cv=$("#circuit"),ctx=cv.getContext("2d");let W,H,paths=[],pulses=[],dpr,raf,vis=true,cols;
  const G=44;
  function colors(){const s=getComputedStyle(document.documentElement);cols={a:s.getPropertyValue("--accent").trim(),b:s.getPropertyValue("--accent2").trim(),l:document.documentElement.dataset.theme==="light"?"rgba(10,20,40,.10)":"rgba(255,255,255,.07)"}}
  initCircuit.recolor=colors;
  function build(){
    dpr=Math.min(devicePixelRatio||1,2);const r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    const gx=Math.floor(W/G),gy=Math.floor(H/G);paths=[];pulses=[];
    const n=Math.round(Math.min(46,gx*gy/22));
    for(let k=0;k<n;k++){
      let x=Math.floor(Math.random()*gx),y=Math.floor(Math.random()*gy),dir=Math.random()<.5?0:1;const pts=[[x,y]];
      const segs=3+Math.floor(Math.random()*4);
      for(let s=0;s<segs;s++){const len=2+Math.floor(Math.random()*6),sg=Math.random()<.5?-1:1;if(dir===0)x=Math.max(0,Math.min(gx,x+sg*len));else y=Math.max(0,Math.min(gy,y+sg*len));pts.push([x,y]);dir^=1}
      const P=pts.map(p=>[p[0]*G+G/2,p[1]*G+G/2]);let tot=0;const cum=[0];
      for(let i=1;i<P.length;i++){tot+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);cum.push(tot)}
      if(tot>0)paths.push({P,cum,tot});
    }
    paths.forEach((p,i)=>{if(i%2===0)pulses.push({p,t:Math.random()*p.tot,v:50+Math.random()*70,c:Math.random()<.7?0:1})});
  }
  function at(p,d){let i=1;while(i<p.cum.length-1&&p.cum[i]<d)i++;const t=(d-p.cum[i-1])/(p.cum[i]-p.cum[i-1]||1);return[p.P[i-1][0]+(p.P[i][0]-p.P[i-1][0])*t,p.P[i-1][1]+(p.P[i][1]-p.P[i-1][1])*t]}
  function draw(dt){
    ctx.clearRect(0,0,W,H);ctx.lineWidth=1.4;ctx.lineJoin="round";ctx.strokeStyle=cols.l;
    paths.forEach(p=>{ctx.beginPath();p.P.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.stroke();
      [p.P[0],p.P[p.P.length-1]].forEach(q=>{ctx.beginPath();ctx.arc(q[0],q[1],3,0,7);ctx.stroke()})});
    pulses.forEach(u=>{
      u.t+=u.v*dt;if(u.t>u.p.tot+60)u.t=-60;
      const col=u.c?cols.b:cols.a;
      for(let k=0;k<14;k++){const d=u.t-k*5;if(d<0||d>u.p.tot)continue;const [x,y]=at(u.p,d);ctx.globalAlpha=(1-k/14)*.9;ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,k?2.2-k*.1:2.8,0,7);ctx.fill()}
      ctx.globalAlpha=1;
    });
  }
  let last=0;
  function loop(t){if(vis){const dt=Math.min(.05,(t-last)/1000||0);last=t;draw(dt)}raf=requestAnimationFrame(loop)}
  colors();build();
  if(reduce){draw(0);}else raf=requestAnimationFrame(loop);
  let rt;addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(()=>{build();if(reduce)draw(0)},200)});
  new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(cv);
}

/* ---------- init ---------- */
renderMarquee();applyLang(false);initCircuit();onScroll();
})();
