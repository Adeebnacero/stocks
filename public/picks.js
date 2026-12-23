// Names, notes and ranking rules. Prices come from /api/picks.
const INFO = {
  SSU: ["Southern Sun", "Hotels"],
  ADH: ["ADvTECH", "Private education"],
  FTB: ["Fairvest B", "Property"],
  OUT: ["OUTsurance", "Insurance"],
  OMU: ["Old Mutual", "Insurance"],
  PPH: ["Pepkor", "Retail"],
  NTC: ["Netcare", "Hospitals"],
  GRT: ["Growthpoint", "Property"],
  RDF: ["Redefine", "Property"],
  SLM: ["Sanlam", "Insurance"],
  FSR: ["FirstRand", "Banking"],
  QLT: ["Quilter", "Wealth management"],
  MTM: ["Momentum", "Insurance"],
  PAN: ["Pan African Resources", "Gold mining"],
  KST: ["PSG Financial Services", "Wealth management"],
  SDO: ["Stadio", "Private education"],
  TKG: ["Telkom", "Telecoms"],
  MTN: ["MTN", "Telecoms"],
  SBK: ["Standard Bank", "Banking"],
  CPI: ["Capitec", "Banking"],
  SHP: ["Shoprite", "Groceries"],
  DSY: ["Discovery", "Insurance"],
  ABG: ["Absa", "Banking"],
  REM: ["Remgro", "Investment holding"],
  GFI: ["Gold Fields", "Gold mining"],
  BTI: ["British American Tobacco", "Tobacco"],
  TBS: ["Tiger Brands", "Food"],
  CLS: ["Clicks", "Pharmacy retail"],
  BVT: ["Bidvest", "Services"],
  VOD: ["Vodacom", "Telecoms"],
  NED: ["Nedbank", "Banking"],
  NPN: ["Naspers", "Technology"],
};
// Research notes don't update by themselves, so each one shows when it was checked.
const NOTES = {
  SSU: ["Recent profit was lifted by the All Blacks tour.", "22 Dec 2026"],
  ADH: ["Costs about 24 times its yearly earnings.", "22 Dec 2026"],
  FTB: ["Trades about 21% above its net asset value.", "22 Dec 2026"],
  OUT: ["Costs about 26 times its yearly earnings.", "22 Dec 2026"],
  SDO: ["Costs about 42 times its yearly earnings.", "22 Dec 2026"],
  TKG: ["MTN is weighing a takeover bid, so the price could drop if that falls away.", "22 Dec 2026"],
};
const KEYS = ["w1","m1","m3","m6","y1","y3","y5"];
const LABEL = {w1:"1 week",m1:"1 month",m3:"3 months",m6:"6 months",y1:"1 year",y3:"3 years",y5:"5 years"};
const LOW_COST_MAX = 100;
const dayText = (d, year) => new Date(d*864e5).toLocaleDateString("en-GB",{day:"numeric",month:"short",...(year?{year:"numeric"}:{}),timeZone:"UTC"});
// The latest weekday 16:00 UTC (18:00 in South Africa) that has passed. The
// scheduled update can start up to an hour after that, so allow for it.
const lastUpdateDue = (now=Date.now()) => {
  const d = new Date(now - 17*36e5); // before 17:00 UTC this lands on the day before
  d.setUTCHours(16,0,0,0);
  while ([0,6].includes(d.getUTCDay())) d.setUTCDate(d.getUTCDate()-1);
  return d.getTime();
};
let SHARES = [], DAILY = false;
const setPrices = data => {
  DAILY = data.daily;
  SHARES = data.shares.filter(p => INFO[p.code]).map(p => {
    const s = {...p, name:INFO[p.code][0], sector:INFO[p.code][1], asOf:dayText(p.day), url:"https://www.sharenet.co.za/jse/"+p.code};
    KEYS.forEach(k => { s[k] = p.past[k]===null ? null : (p.price/p.past[k]-1)*100; });
    const known = KEYS.slice(1).filter(k => s[k]!==null);
    s.up = known.filter(k => s[k]>0).length; s.of = known.length;
    s.low = p.price < LOW_COST_MAX;
    s.notes = [];
    if (p.change!==null && p.change<=-3) s.notes.push(`Fell ${Math.abs(p.change).toFixed(1)}% on ${s.asOf}.`);
    if (p.price>=p.hi*0.97) s.notes.push("Within 3% of its 12-month high.");
    if (p.price<=p.hi*0.8) s.notes.push(`Down ${Math.round((1-p.price/p.hi)*100)}% from its 12-month high.`);
    if (NOTES[p.code]) s.notes.push(`${NOTES[p.code][0]} (Checked ${NOTES[p.code][1]}.)`);
    return s;
  });
};
const yearly = (pct,n) => (Math.pow(1+pct/100,1/n)-1)*100;
const STREAMS = [
 {id:"quick",name:"Quick wins",span:"3 to 6 months",measure:"average 3 and 6 month move",unit:"",
  rule:"Up over 1, 3 and 6 months. Ranked by the average of the 3 and 6 month moves.",
  ok:s=>s.m1>0&&s.m3>0&&s.m6>0, score:s=>(s.m3+s.m6)/2},
 {id:"year",name:"Short term",span:"1 year",measure:"move over 1 year",unit:"",
  rule:"Up over 3 months, 6 months and 1 year. Ranked by the 1 year move.",
  ok:s=>s.m3>0&&s.m6>0&&s.y1>0, score:s=>s.y1},
 {id:"long",name:"Longer term",span:"1 to 5 years",measure:"growth a year",unit:" a year",
  rule:"Up over 1, 3 and 5 years. Ranked by yearly growth, using the weaker of the 3 and 5 year rates.",
  ok:s=>s.y1>0&&s.y3!==null&&s.y3>0&&(s.y5===null||s.y5>0),
  score:s=>Math.min(yearly(s.y3,3), s.y5===null?Infinity:yearly(s.y5,5))}
];
const picks = (stream,low,n=4) => SHARES.filter(s=>s.low===low&&stream.ok(s)).sort((a,b)=>stream.score(b)-stream.score(a)).slice(0,n);
const top3 = k => SHARES.filter(s=>s[k]!==null).sort((a,b)=>b[k]-a[k]).slice(0,3);
const rand = n => "R"+n.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2}).replace(/,/g,"\u00a0");
const pct = (n,d=1) => n===null?"No data":(n>0?"+":n<0?"\u2212":"")+Math.abs(n).toFixed(d)+"%";
const buys = (s,amount=1000) => { const n=amount/s.price; return n>=10?Math.floor(n)+" shares":n.toFixed(2)+(n>=1?" shares":" of a share"); };
if (typeof module!=="undefined") module.exports={lastUpdateDue,setPrices,shares:()=>SHARES,STREAMS,picks,top3,pct,INFO};
