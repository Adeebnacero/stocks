// Shared drawing helpers: icons (Lucide, ISC licence), price curves and the share detail chart.
const ICONS =
{
 "Hotels": "<path d=\"M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8\" /> <path d=\"M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4\" /> <path d=\"M12 4v6\" /> <path d=\"M2 18h20\" />",
 "Private education": "<path d=\"M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z\" /> <path d=\"M22 10v6\" /> <path d=\"M6 12.5V16a6 3 0 0 0 12 0v-3.5\" />",
 "Property": "<path d=\"M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z\" /> <path d=\"M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2\" /> <path d=\"M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2\" /> <path d=\"M10 6h4\" /> <path d=\"M10 10h4\" /> <path d=\"M10 14h4\" /> <path d=\"M10 18h4\" />",
 "Insurance": "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" /> <path d=\"m9 12 2 2 4-4\" />",
 "Retail": "<path d=\"M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z\" /> <path d=\"M3 6h18\" /> <path d=\"M16 10a4 4 0 0 1-8 0\" />",
 "Hospitals": "<path d=\"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z\" /> <path d=\"M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27\" />",
 "Wealth management": "<path d=\"M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z\" /> <path d=\"M21.21 15.89A10 10 0 1 1 8 2.83\" />",
 "Gold mining": "<path d=\"M14.531 12.469 6.619 20.38a1 1 0 1 1-3-3l7.912-7.912\" /> <path d=\"M15.686 4.314A12.5 12.5 0 0 0 5.461 2.958 1 1 0 0 0 5.58 4.71a22 22 0 0 1 6.318 3.393\" /> <path d=\"M17.7 3.7a1 1 0 0 0-1.4 0l-4.6 4.6a1 1 0 0 0 0 1.4l2.6 2.6a1 1 0 0 0 1.4 0l4.6-4.6a1 1 0 0 0 0-1.4z\" /> <path d=\"M19.686 8.314a12.501 12.501 0 0 1 1.356 10.225 1 1 0 0 1-1.751-.119 22 22 0 0 0-3.393-6.319\" />",
 "Telecoms": "<path d=\"M4.9 16.1C1 12.2 1 5.8 4.9 1.9\" /> <path d=\"M7.8 4.7a6.14 6.14 0 0 0-.8 7.5\" /> <circle cx=\"12\" cy=\"9\" r=\"2\" /> <path d=\"M16.2 4.8c2 2 2.26 5.11.8 7.47\" /> <path d=\"M19.1 1.9a9.96 9.96 0 0 1 0 14.1\" /> <path d=\"M9.5 18h5\" /> <path d=\"m8 22 4-11 4 11\" />",
 "Banking": "<line x1=\"3\" x2=\"21\" y1=\"22\" y2=\"22\" /> <line x1=\"6\" x2=\"6\" y1=\"18\" y2=\"11\" /> <line x1=\"10\" x2=\"10\" y1=\"18\" y2=\"11\" /> <line x1=\"14\" x2=\"14\" y1=\"18\" y2=\"11\" /> <line x1=\"18\" x2=\"18\" y1=\"18\" y2=\"11\" /> <polygon points=\"12 2 20 7 4 7\" />",
 "Groceries": "<circle cx=\"8\" cy=\"21\" r=\"1\" /> <circle cx=\"19\" cy=\"21\" r=\"1\" /> <path d=\"M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12\" />",
 "Investment holding": "<path d=\"m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z\" /> <path d=\"m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65\" /> <path d=\"m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65\" />",
 "Tobacco": "<path d=\"M17 12H3a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h14\" /> <path d=\"M18 8c0-2.5-2-2.5-2-5\" /> <path d=\"M21 16a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\" /> <path d=\"M22 8c0-2.5-2-2.5-2-5\" /> <path d=\"M7 12v4\" />",
 "Food": "<path d=\"M2 22 16 8\" /> <path d=\"M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z\" /> <path d=\"M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z\" /> <path d=\"M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z\" /> <path d=\"M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z\" /> <path d=\"M11.47 17.47 13 19l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L5 19l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z\" /> <path d=\"M15.47 13.47 17 15l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L9 15l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z\" /> <path d=\"M19.47 9.47 21 11l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L13 11l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z\" />",
 "Pharmacy retail": "<path d=\"m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z\" /> <path d=\"m8.5 8.5 7 7\" />",
 "Services": "<path d=\"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16\" /> <rect width=\"20\" height=\"14\" x=\"2\" y=\"6\" rx=\"2\" />",
 "Technology": "<rect width=\"16\" height=\"16\" x=\"4\" y=\"4\" rx=\"2\" /> <rect width=\"6\" height=\"6\" x=\"9\" y=\"9\" rx=\"1\" /> <path d=\"M15 2v2\" /> <path d=\"M15 20v2\" /> <path d=\"M2 15h2\" /> <path d=\"M2 9h2\" /> <path d=\"M20 15h2\" /> <path d=\"M20 9h2\" /> <path d=\"M9 2v2\" /> <path d=\"M9 20v2\" />",
 "alert": "<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\" /> <path d=\"M12 9v4\" /> <path d=\"M12 17h.01\" />",
 "close": "<path d=\"M18 6 6 18\" /> <path d=\"m6 6 12 12\" />",
 "quick": "<path d=\"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z\" />",
 "year": "<path d=\"M8 2v4\" /> <path d=\"M16 2v4\" /> <rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\" /> <path d=\"M3 10h18\" /> <path d=\"M8 14h.01\" /> <path d=\"M12 14h.01\" /> <path d=\"M16 14h.01\" /> <path d=\"M8 18h.01\" /> <path d=\"M12 18h.01\" /> <path d=\"M16 18h.01\" />",
 "long": "<path d=\"M7 20h10\" /> <path d=\"M10 20c5.5-2.5.8-6.4 3-10\" /> <path d=\"M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z\" /> <path d=\"M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z\" />",
 "up": "<polyline points=\"22 7 13.5 15.5 8.5 10.5 2 17\" /> <polyline points=\"16 7 22 7 22 13\" />",
 "go": "<path d=\"m9 18 6-6-6-6\" />"
};
const icon = k => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]||""}</svg>`;
const DAYS = {y5:1826,y3:1095,y1:365,m6:182,m3:91,m1:30,w1:7};
const SPAN = {quick:"m6",year:"y1",long:"y5"};
// prices from `from` until the latest, oldest first; d is days before the latest price
const known = (s,from) => {
  const end=s.series.at(-1)[0],a=s.series.filter(([d])=>end-d<=DAYS[from]+(DAILY?0:1)).map(([d,v])=>({d:end-d,v,t:dayText(d,true)}));
  a.at(-1).t="Latest"; return a;
};
// smooth line that passes through every point and never overshoots
const curve = p => {
  const n=p.length,h=[],m=[],t=[];
  for(let i=0;i<n-1;i++){h[i]=p[i+1][0]-p[i][0];m[i]=(p[i+1][1]-p[i][1])/h[i]}
  t[0]=m[0];t[n-1]=m[n-2];
  for(let i=1;i<n-1;i++)t[i]=m[i-1]*m[i]<=0?0:3*(h[i-1]+h[i])/((2*h[i]+h[i-1])/m[i-1]+(h[i]+2*h[i-1])/m[i]);
  let d=`M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for(let i=0;i<n-1;i++)d+=`C${[p[i][0]+h[i]/3,p[i][1]+t[i]*h[i]/3,p[i+1][0]-h[i]/3,p[i+1][1]-t[i+1]*h[i]/3,p[i+1][0],p[i+1][1]].map(v=>v.toFixed(1)).join(" ")}`;
  return d;
};
let gid=0;
const spark = (s,from,W=100,H=40,area=true) => {
  const a=known(s,from),lo=Math.min(...a.map(p=>p.v)),hi=Math.max(...a.map(p=>p.v)),o=a[0].d,r=hi-lo||1,g="g"+(gid++);
  const p=a.map(q=>[(1-q.d/o)*W,H-4-(q.v-lo)/r*(H-10)]),d=curve(p);
  return `<svg class="spark ${s.price>=a[0].v?"rise":"fall"}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${area?`<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".32"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="${d}L${W} ${H}L0 ${H}Z" fill="url(#${g})"/>`:""}<path d="${d}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linecap="round"/></svg>`;
};
// ---- share detail sheet, used by both designs ----
const sheet = document.createElement("dialog"); sheet.id="sheet"; sheet.setAttribute("aria-labelledby","sh-name");
let open=null, range="y1", amount=()=>1000;
const drawSheet = () => {
  const s=open,first=known(s,range)[0],chg=s[range]??(s.price/first.v-1)*100;
  sheet.innerHTML=`<div class="sh-in"><div class="sh-top"><span class="badge">${icon(s.sector)}</span><div><h2 id="sh-name">${s.name}</h2><p>${s.code} · ${s.sector}</p></div><button id="sh-x" class="x" aria-label="Close">${icon("close")}</button></div>
  <div class="sh-price"><b>${rand(s.price)}</b><span class="${chg>=0?"rise":"fall"}">${pct(chg)}</span></div><p class="mute">${first.d<DAYS[range]-10?"Since "+first.t:"Over "+LABEL[range]}. Price from ${s.asOf}.</p>
  <div class="plot"><svg id="sh-c" role="img" aria-label="${s.name} price from ${rand(first.v)} to ${rand(s.price)}, ${pct(chg)}"></svg><div id="sh-tip"></div></div>
  <div class="seg" role="group" aria-label="Chart range">${[["m6","6 months"],["y1","1 year"],["y5","5 years"]].map(([k,n])=>`<button id="sh-${k}" data-r="${k}" aria-pressed="${k===range}">${n}</button>`).join("")}</div>
  ${DAILY?"":`<p class="mute small">The line joins ${known(s,range).length} known prices. Daily swings between them aren't shown.</p>`}
  <h3>Moves</h3><div class="moves">${KEYS.slice(1).map(k=>`<div><span>${LABEL[k]}</span><b class="${s[k]===null?"":s[k]>=0?"rise":"fall"}">${pct(s[k],Math.abs(s[k])>=100?0:1)}</b></div>`).join("")}</div>
  <h3>12-month range</h3><div class="rng"><i style="left:${Math.min(100,Math.max(0,(s.price-s.lo)/(s.hi-s.lo)*100))}%"></i></div><div class="ends"><span>${rand(s.lo)} low</span><span>${rand(s.hi)} high</span></div>
  ${s.notes.length?`<div class="note">${icon("alert")}<div>${s.notes.map(n=>`<p>${n}</p>`).join("")}</div></div>`:""}
  <p class="buyline"><b>${rand(amount()).replace(/\.00$/,"")}</b> buys about <b>${buys(s,amount())}</b>, before fees.</p>
  <a class="out" href="${s.url}">Latest price on Sharenet</a></div>`;
  plot();
};
const plot = () => {
  const el=document.getElementById("sh-c"); if(!el||!open)return;
  const a=known(open,range),W=el.clientWidth,H=el.clientHeight,R=58,B=24,T=12,lo=Math.min(...a.map(p=>p.v)),hi=Math.max(...a.map(p=>p.v)),pad=(hi-lo)*.12||1,x=d=>6+(1-d/a[0].d)*(W-R-12),y=v=>T+(hi+pad-v)/(hi-lo+2*pad)*(H-B-T);
  const p=a.map(q=>[x(q.d),y(q.v)]),d=curve(p),up=open.price>=a[0].v;
  const ticks=[lo,(lo+hi)/2,hi];
  el.setAttribute("class",up?"rise":"fall");
  el.innerHTML=`<defs><linearGradient id="big" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".28"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>`+
  ticks.map(v=>`<line x1="0" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${W}" y="${y(v)+4}" text-anchor="end">${v>=1000?"R"+Math.round(v):rand(v)}</text>`).join("")+
  `<path d="${d}L${p.at(-1)[0]} ${H-B}L${p[0][0]} ${H-B}Z" fill="url(#big)"/><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>`+
  p.map((q,i)=>i===p.length-1||!DAILY?`<circle cx="${q[0]}" cy="${q[1]}" r="${i===p.length-1?5:3.5}" class="dot"/>`:"").join("")+
  `<text x="0" y="${H-4}">${a[0].t}</text><text x="${W-R}" y="${H-4}" text-anchor="end">Now</text>`;
  const tip=document.getElementById("sh-tip");
  el.onpointermove=e=>{const px=e.clientX-el.getBoundingClientRect().left,i=p.reduce((b,q,j)=>Math.abs(q[0]-px)<Math.abs(p[b][0]-px)?j:b,0);
    tip.textContent=a[i].t+": "+rand(a[i].v);tip.style.cssText=`opacity:1;left:${Math.min(W-150,Math.max(0,p[i][0]-70))}px;top:${Math.max(-6,p[i][1]-46)}px`};
  el.onpointerleave=()=>tip.style.opacity=0;
};
const openShare = (code,from) => { open=SHARES.find(s=>s.code===code); range=from||"y1"; drawSheet(); if(!sheet.open)sheet.showModal(); plot(); sheet.scrollTop=0; };
sheet.addEventListener("click",e=>{
  if(e.target===sheet||e.target.closest("#sh-x"))return sheet.close();
  const b=e.target.closest("[data-r]"); if(b){range=b.dataset.r;drawSheet();document.getElementById("sh-"+range).focus()}
});
document.body.append(sheet);
addEventListener("resize",plot);
document.addEventListener("click",e=>{const b=e.target.closest("[data-code]");if(b)openShare(b.dataset.code,b.dataset.from)});
