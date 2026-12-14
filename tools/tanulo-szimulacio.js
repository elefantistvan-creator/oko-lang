// Okoling – szimulált tanulók: a VALÓDI app-kódot futtatja (words.js, gyakorlo.js, prem.js, szotar.js) virtuális idővel.
// Futtatás: node tools/tanulo-szimulacio.js   (a docs/ mappából olvas)
// Tanuló-modell: van egy „valódi tudása” (lépcső 0–100), ami a tanult szavakkal nő; egy mondat esélye a tudás és az app
// által adott nehézség (g.sub) különbségétől függ; a szavak felejtése exponenciális (mint az srs-szimulacio.js-ben).
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path');
const DOCS = path.join(__dirname, '..', 'docs');

function makeApp(tgt, lang){
  let now = Date.UTC(2027, 0, 4, 8, 0, 0);
  const RD = Date;
  class D extends RD { constructor(...a){ if(a.length) super(...a); else super(now); } static now(){ return now; } }
  const store = {};
  const elStub = () => ({ style:{ setProperty(){} }, classList:{ add(){}, remove(){}, toggle(){}, contains(){ return false; } }, querySelectorAll(){ return []; }, querySelector(){ return null; },
    appendChild(){}, setAttribute(){}, addEventListener(){}, innerHTML:'', dataset:{}, after(){}, remove(){} });
  const ctx = {
    console, URLSearchParams, Math, JSON, Object, Array, String, Number, Set, Map, Promise, RegExp, Intl, parseInt, parseFloat, isNaN, setTimeout(){ return 0; }, clearTimeout(){}, setInterval(){ return 0; },
    Date:D, localStorage:{ getItem:k => store[k] ?? null, setItem:(k,v) => { store[k] = String(v); }, removeItem:k => { delete store[k]; } },
    location:{ search:`?lang=${lang}&target=${tgt}`, pathname:'/', replace(){} }, navigator:{ language:lang },
    document:Object.assign(elStub(), { documentElement:elStub(), getElementById:() => null, createElement:elStub, body:elStub() }),
    addEventListener(){}, MutationObserver:class{ observe(){} },
  };
  ctx.window = ctx; ctx.globalThis = ctx; ctx.self = ctx;
  vm.createContext(ctx);
  const load = f => vm.runInContext(fs.readFileSync(path.join(DOCS, f), 'utf8').replace(/^'use strict';/m, ''), ctx, { filename:f });
  load('i18n.js');
  // az index.html-ben élő segédek, amiket a szabályok használnak
  vm.runInContext(`var S = {}; var save = () => {}; var esc = s => String(s); var app = document.body; var $ = () => null; var NATIVE = null;
    var claudeSample = Promise.resolve(null); var lc = s => String(s).toLowerCase(); var strip = s => s; var tokens = s => String(s).split(/\\s+/);
    var okoDay = () => {}; var okoLater = () => {}; var okoShow = () => {}; var home = () => {};`, ctx);
  for(const f of ['words.x.js','words.en.js','kezdo.en.js','fm.en.js','words.js','gyakorlo.js','kezdo.js','prem.js','szotar.js']){
    try{ load(f); }catch(e){ console.error('betöltés:', f, e.message); }
  }
  return { ctx, run:code => vm.runInContext(code, ctx), tick:ms => { now += ms; } };
}
module.exports = { makeApp };

// ---------------- a szimuláció ----------------
let REVW = process.env.REVW;   // az ismétlés súlya a szintben; alapból az appé (REV_LV_W), REVW=2 a régi szabály
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647, (seed - 1) / 2147483646);
const DAY = 86400000;
// tanulótípusok: self = amit bevall (0–10), real = valódi tudás lépcsőben (0–100), active = ennyi eséllyel jön el egy nap, mem = emlékezet (nap)
const TYPES = {
  'kezdő, szorgalmas':  { self:2, real:18, active:0.9,  mem:6 },
  'kezdő, ritkán jön':  { self:2, real:18, active:0.45, mem:6 },
  'túlbecsüli magát':   { self:6, real:25, active:0.85, mem:5 },
  'alulbecsüli magát':  { self:1, real:50, active:0.85, mem:7 },
  'haladó':             { self:7, real:68, active:0.8,  mem:8 },
};
function simulate(tgt, type, days, sd){
  seed = sd; const t = TYPES[type];
  const A = makeApp(tgt, 'hu'), C = new Proxy({}, { get:(_, k) => A.run(String(k)) });   // a const-ok nem a kontextus tulajdonságai: névvel érjük el
  A.run(`S.profile = { name:'Sim', level:${t.self}, startLv:${t.self}, at:Date.now() }; S.placed = true; G().sub = ${t.self * 10};`);
  const NOW = () => A.run('Date.now()');   // a virtuális idő (nem a gépé)
  let real = t.real; const mem = {};                 // szó → { S: tartósság napban, last: utolsó felidézés napja }
  const out = { days:[], unlock:null, blockedDays:0, active:0, sentences:0 };
  const pSent = () => { const g = C.G(); return 0.98 / (1 + Math.exp((g.sub - real - 6) / 3)); };
  const sentence = (w) => { const ok = rnd() < pSent(); C.lvRecord(ok, 1); out.sentences++; real += 0.004; return ok; };
  for(let d = 0; d < days; d++){
    A.tick(DAY); C.G();                               // új nap: a napi számlálók nullázódnak
    const dn = C.dayN();
    if(rnd() < t.active){
      out.active++;
      const g = C.G();
      // 1) esedékes ismétlés, 10-es körökben, napi plafonig
      let guard = 0;
      while(C.srsDue().length && C.revLeft() && guard++ < 10){
        C.srsDue().slice(0, Math.min(10, C.revLeft())).forEach(([w, rec]) => {
          const m = mem[w] || (mem[w] = { S:t.mem * (0.7 + rnd()*0.6), last:dn });
          const p = Math.exp(-(dn - m.last) / m.S) * 0.97, ok = rnd() < p;
          g.revToday = (g.revToday || 0) + 1; C.srsGrade(rec, ok);
          const rw = REVW != null ? +REVW : C.REV_LV_W; if(rw) C.lvRecord(ok, rw);
          m.S = ok ? m.S * (1.6 + 2.2 * (1 - p)) : Math.max(0.6, m.S * 0.45); m.last = dn;
        });
      }
      // 2) új szavak: ha van még esedékes ismétlés, az app nem enged újat (ez a „blokkolt nap”)
      if(C.srsDue().length && C.DAILY() - g.newToday > 0) out.blockedDays++;
      while(!C.srsDue().length && g.queue.length && C.DAILY() - g.newToday > 0){
        const w = g.queue[0], idx = C.WORDS.indexOf(w);
        for(let i = 0; i < 5; i++) sentence(w);
        const rec = g.words[w] = { items:[{ id:1, de:'x', hu:'x' }], n:0, m:'sim', done:NOW(), st:0, due:dn + 1, band:idx };
        g.newToday++; g.queue = g.queue.filter(x => x !== w); real += 0.05;
        mem[w] = { S:t.mem * (0.7 + rnd()*0.6), last:dn };
      }
      // 3) napi mix (10 friss mondat)
      if(C.mixReady() && !C.mixDone()){ for(let i = 0; i < 10; i++) sentence(); g.mix = { day:C.today(), items:[], n:10, ok:0, done:true }; }
      C.premCheckUnlock(); if(C.S.premOpen && out.unlock == null) out.unlock = d + 1;
    }
    const g = C.G(), learned = Object.values(g.words).filter(v => v.done).length;
    const recent = Object.values(g.words).filter(v => v.done && NOW() - v.done < 7*DAY).map(v => v.band);
    out.days.push({ d:d+1, sub:g.sub, real:Math.round(real), learned, due:C.srsDue().length, band:recent.length ? Math.round(recent.reduce((a,b)=>a+b,0)/recent.length) : null });
  }
  return out;
}
function report(tgt, days, N){
  console.log(`\n===== Tanult nyelv: ${tgt === 'de' ? 'NÉMET' : 'ANGOL'} · ${days} nap · ${N} futás átlaga =====`);
  console.log('típus                 | jön | app-szint / valódi (30. · 90. · végén) | tanult szó | blokk-nap | prémium nyílik | esed. ismétlés a végén');
  for(const type of Object.keys(TYPES)){
    let acc = null;
    for(let s = 1; s <= N; s++){
      const r = simulate(tgt, type, days, s * 97);
      const pick = d => r.days[Math.min(d, days) - 1];
      const row = { a30:pick(30).sub, r30:pick(30).real, a90:pick(90).sub, r90:pick(90).real, aE:pick(days).sub, rE:pick(days).real, learned:pick(days).learned, blocked:r.blockedDays, unlock:r.unlock || days + 1, due:pick(days).due, active:r.active };
      if(!acc) acc = Object.fromEntries(Object.keys(row).map(k => [k, 0]));
      for(const k in row) acc[k] += row[k] / N;
    }
    const f = x => Math.round(x);
    console.log(`${type.padEnd(21)} | ${String(f(acc.active)).padStart(3)} | ${f(acc.a30)}/${f(acc.r30)} · ${f(acc.a90)}/${f(acc.r90)} · ${f(acc.aE)}/${f(acc.rE)}`.padEnd(64) + ` | ${String(f(acc.learned)).padStart(10)} | ${String(f(acc.blocked)).padStart(9)} | ${acc.unlock > days ? '   –' : (f(acc.unlock) + '. nap').padStart(9)}      | ${f(acc.due)}`);
  }
}
if(require.main === module){
  const days = +(process.argv[2] || 180), N = +(process.argv[3] || 10);
  report('de', days, N); report('en', days, N);
}
